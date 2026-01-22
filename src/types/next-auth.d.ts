import { Role, Workspace } from '@prisma/client';
import 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      email: string;
      name?: string | null;
      image?: string | null;
      role: Role;
      workspaces: Workspace[];
    };
  }

  interface User {
    id: string;
    email: string;
    name?: string | null;
    role: Role;
    workspaces: Workspace[];
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    role: Role;
    workspaces: Workspace[];
  }
}
