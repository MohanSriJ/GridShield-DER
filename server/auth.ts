import crypto from 'node:crypto';
import type { Request, Response, NextFunction } from 'express';
import type { OperatorUser, UserRole } from '../../shared/types.ts';

const TOKEN_SECRET = process.env.GRIDSHIELD_SECRET || 'gridshield-der-dev-secret-2026';

export interface DemoAccount extends OperatorUser {
  password: string;
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    id: 'L2-OP-409',
    name: 'Lukas Weber',
    email: 'l.weber@eon-gridshield.demo',
    password: 'l2-essen-password',
    role: 'LEVEL_2',
    title: 'Level 2 Substation Operator',
    assignedSubstationId: 'SUB-ESSEN-01',
    assignedSubstationName: 'Essen-Nord Distribution Hub',
  },
  {
    id: 'L2-OP-512',
    name: 'Elena Richter',
    email: 'e.richter@eon-gridshield.demo',
    password: 'l2-munich-password',
    role: 'LEVEL_2',
    title: 'Level 2 Substation Operator',
    assignedSubstationId: 'SUB-MUN-03',
    assignedSubstationName: 'Munich-West Smart Feeder Hub',
  },
  {
    id: 'L3-DSO-101',
    name: 'Dr. Marcus Hoffmann',
    email: 'm.hoffmann@eon-gridshield.demo',
    password: 'l3-central-password',
    role: 'LEVEL_3',
    title: 'Level 3 Central DSO Grid Commander',
    assignedSubstationId: null,
    assignedSubstationName: null,
  },
  {
    id: 'OBS-DEMO-01',
    name: 'E.ON Command Observer',
    email: 'observer@eon-gridshield.demo',
    password: 'observer-password',
    role: 'OBSERVER',
    title: 'Command Centre Read-Only Observer',
    assignedSubstationId: null,
    assignedSubstationName: null,
  },
  {
    id: 'CUST-HOME-01',
    name: 'Hannah Lindner',
    email: 'customer@eon-gridshield.demo',
    password: 'customer-portal-password',
    role: 'CUSTOMER',
    title: 'Smart Home Energy Customer (Essen-Nord)',
    assignedSubstationId: null,
    assignedSubstationName: 'Home Feeder · SUB-ESSEN-01',
  },
];

export function stripPassword(acc: DemoAccount): OperatorUser {
  const { password: _pw, ...user } = acc;
  return user;
}

export function signToken(user: OperatorUser): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: user.id,
      role: user.role,
      substation: user.assignedSubstationId,
      exp: Date.now() + 1000 * 60 * 60 * 12,
    }),
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyToken(token: string): OperatorUser | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', TOKEN_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub: string;
      exp: number;
    };
    if (parsed.exp < Date.now()) return null;
    const found = DEMO_ACCOUNTS.find((a) => a.id === parsed.sub);
    return found ? stripPassword(found) : null;
  } catch {
    return null;
  }
}

export interface AuthedRequest extends Request {
  user?: OperatorUser;
}

export function attachOptionalUser(req: AuthedRequest, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    const token = header.slice(7).trim();
    const user = verifyToken(token);
    if (user) {
      req.user = user;
    }
  }
  next();
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please log in.' });
    return;
  }
  const user = verifyToken(header.slice(7).trim());
  if (!user) {
    res.status(401).json({ error: 'Invalid or expired session token.' });
    return;
  }
  req.user = user;
  next();
}

export function requireRoles(...roles: UserRole[]) {
  return (req: AuthedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        error: `Access denied. Role ${req.user.role} cannot perform this operation. Required: ${roles.join(' or ')}.`,
      });
      return;
    }
    next();
  };
}

export function canAccessSubstation(user: OperatorUser, substationId: string): boolean {
  if (user.role === 'LEVEL_3' || user.role === 'OBSERVER') return true;
  return user.assignedSubstationId === substationId;
}
