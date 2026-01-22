# Pililokal MVP - Modern Project Management Dashboard

![Next.js](https://img.shields.io/badge/Next.js-15.0-black?style=for-the-badge&logo=next.js)
![React](https://img.shields.io/badge/React-19.0-blue?style=for-the-badge&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?style=for-the-badge&logo=typescript)
![Prisma](https://img.shields.io/badge/Prisma-5.22-2D3748?style=for-the-badge&logo=prisma)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.0-38B2AC?style=for-the-badge&logo=tailwind-css)
![Docker](https://img.shields.io/badge/Docker-3.8-2496ED?style=for-the-badge&logo=docker)

A modern, full-featured project management dashboard built with Next.js 15, featuring authentication, kanban boards, client management, and real-time analytics.

## ✨ Features

### 📊 Dashboard & Analytics
- **Overview Dashboard**: Real-time metrics and performance insights
- **Interactive Charts**: Area, bar, and pie graphs with Recharts
- **Recent Sales & Activity**: Timeline of recent transactions and user activities
- **Responsive Design**: Fully responsive layout for all devices

### 📋 Project Management
- **Kanban Board**: Drag-and-drop task management with @dnd-kit
- **Task Management**: Create, assign, and track tasks with status updates
- **Multi-Workspace Support**: Organize work across LVS Marketing and Pililokal workspaces
- **Task Status Tracking**: TODO → IN_PROGRESS → DONE workflow

### 👥 Client & Relationship Management
- **Client Database**: Comprehensive client information management
- **Contact Management**: Email, phone, company, and location tracking
- **Tag System**: Categorize clients with custom tags
- **Asset Management**: File upload and management for client assets

### 🔐 Authentication & Security
- **NextAuth.js**: Secure authentication with email/password
- **Role-Based Access Control (RBAC)**: 
  - **Admin**: Full system access, user management, workspace assignment
  - **User**: Access to assigned workspace(s) only
- **Workspace Membership**: Flexible assignment to Pililokal, LVS Marketing, or both
- **Session Management**: Secure session handling with JWT
- **Password Hashing**: Bcrypt password encryption

### 🎨 UI/UX Features
- **shadcn/ui Components**: Modern, accessible UI components
- **Dark/Light Mode**: Theme switching with next-themes
- **Command Palette**: ⌘K command menu for quick actions
- **Responsive Sidebar**: Collapsible navigation sidebar
- **Form Components**: Comprehensive form library with validation
- **Data Tables**: Advanced tables with sorting, filtering, pagination

### 🛠️ Developer Experience
- **TypeScript**: Full type safety throughout the application
- **Prisma ORM**: Type-safe database queries and migrations
- **ESLint & Prettier**: Code quality and formatting
- **Husky**: Git hooks for pre-commit checks
- **Docker Support**: Containerized development and production

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ or Bun
- PostgreSQL 16+
- Docker & Docker Compose (optional)

### Option 1: Hybrid Mode (Recommended - Best Performance)

Run PostgreSQL in Docker while running Next.js locally for fastest hot reload:

```bash
# Clone the repository
git clone <repository-url>
cd pililokal-mvp

# Install dependencies
npm install

# Windows: Use the batch script
dev-local.bat

# Or manually:
# Start only PostgreSQL in Docker
docker compose up postgres -d

# Run Next.js locally with Turbopack (fastest)
npm run dev:turbo
```

### Option 2: Full Docker Development

```bash
# Clone the repository
git clone <repository-url>
cd pililokal-mvp

# Start development environment
docker-compose --profile dev up

# Access the application at http://localhost:3000
```

> **Note**: Docker on Windows uses polling-based file watching which is slower than native. For best performance, use Option 1 (Hybrid Mode).

### Option 3: Full Local Development
```bash
# Clone the repository
git clone <repository-url>
cd pililokal-mvp

# Install dependencies
npm install
# or
bun install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your database credentials

# Set up database
npx prisma db push
npx prisma generate

# Start development server with Turbopack
npm run dev:turbo
# or standard webpack
npm run dev

# Access the application at http://localhost:3000
```

## 🔄 Nginx Proxy Setup (Optional)

The project includes optional Nginx reverse proxy support for CORS handling and production-like environment simulation.

### Why Use the Proxy?
- **CORS Support**: Prevents Cross-Origin Resource Sharing errors when integrating with external APIs
- **Production Simulation**: Mimics production environment with proper headers and routing
- **SSL Support**: Optional HTTPS configuration for local development
- **Load Balancing**: Future-proof for scaling

### Quick Start with Proxy

1. **Start with Proxy (Recommended for API work)**:
   ```bash
   # Windows
   dev-local.bat
   # Choose 'Y' when prompted for proxy mode
   
   # Access the application at http://localhost:8080
   ```

2. **Start without Proxy (Simple development)**:
   ```bash
   # Windows
   dev-local.bat
   # Choose 'N' when prompted for proxy mode
   
   # Access the application at http://localhost:3000
   ```

### Proxy Configuration Files

- `nginx.conf` - Main Nginx configuration with CORS headers
- `docker-compose.yml` - Updated with Nginx service
- `dev-local.bat` - Enhanced startup script with mode selection
- `nginx-ssl.conf` - Optional SSL configuration (for HTTPS)
- `generate-ssl.sh` - SSL certificate generator script

### CORS Headers Included

The Nginx configuration automatically adds these headers:
```nginx
Access-Control-Allow-Origin: *
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With
Access-Control-Allow-Credentials: true
```

### Environment Variables

Update your `.env.local` file with proxy settings:
```bash
# Proxy Configuration
NEXT_PUBLIC_API_URL=http://localhost:8080/api
NEXT_PUBLIC_BASE_URL=http://localhost:8080

# Development URLs (choose one)
# For proxy mode: http://localhost:8080
# For direct mode: http://localhost:3000
```

### Troubleshooting

**Proxy not starting?**
- Ensure Docker is running
- Check if port 8080 is available
- Verify Nginx logs: `docker logs pililokal-nginx`

**CORS errors persist?**
- Verify the application is accessed through `localhost:8080` (not `localhost:3000`)
- Check browser console for specific error messages
- Ensure API calls use the proxy URL

## 📁 Project Structure

```
pililokal-mvp/
├── src/
│   ├── app/                    # Next.js 15 App Router pages
│   │   ├── api/               # API routes
│   │   ├── auth/              # Authentication pages
│   │   ├── dashboard/         # Dashboard pages
│   │   └── layout.tsx         # Root layout
│   ├── components/            # Reusable UI components
│   │   ├── ui/               # shadcn/ui components
│   │   ├── layout/           # Layout components
│   │   └── forms/            # Form components
│   ├── features/             # Feature-based components
│   │   ├── auth/             # Authentication components
│   │   ├── kanban/           # Kanban board components
│   │   ├── clients/          # Client management
│   │   ├── products/         # Product management
│   │   └── overview/         # Dashboard analytics
│   ├── lib/                  # Utility libraries
│   │   ├── auth.ts           # Authentication configuration
│   │   ├── prisma.ts         # Database client
│   │   └── actions/          # Server actions
│   ├── hooks/                # Custom React hooks
│   ├── config/               # Configuration files
│   └── constants/            # Constant data
├── prisma/
│   └── schema.prisma         # Database schema
├── public/                   # Static assets
├── docs/                     # Documentation
└── docker-compose.yml        # Docker configuration
```

## 🗄️ Database Schema

The application uses PostgreSQL with the following main models:

### Core Models
- **User**: Authentication and user profiles with role-based access
  - Roles: `ADMIN`, `USER`
  - Workspace memberships: Can be assigned to Pililokal, LVS Marketing, or both
- **Task**: Project tasks with assignees, status, and due dates
- **Client**: Client information and relationship management
- **Asset**: File assets linked to clients
- **Email**: Email communication tracking
- **CalendarEvent**: Calendar and scheduling

### RBAC & Workspace Model

**Roles:**
1. **ADMIN** 
   - Manages all users across the system
   - Assigns workspace memberships (Pililokal, LVS Marketing, or both)
   - Full access to all workspaces and features
   - Can create, update, and deactivate users

2. **USER** 
   - Access limited to assigned workspace(s)
   - Can view and manage tasks within their workspace(s)
   - Cannot access user management features

**Workspace Assignment:**
- Users can be assigned to one or both default workspaces
- Workspace membership is independent of role
- Admins control workspace access through user management interface

### Enums
- **Role**: `ADMIN`, `USER`
- **TaskStatus**: `TODO`, `IN_PROGRESS`, `DONE`
- **Workspace**: `PILILOKAL`, `LVS`

## 🔧 Configuration

### Environment Variables
Create a `.env.local` file with the following variables:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/pililokal_db"

# Authentication
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"

# Optional: Sentry for error tracking
NEXT_PUBLIC_SENTRY_ORG="your-org"
NEXT_PUBLIC_SENTRY_PROJECT="your-project"
```

### Database Setup
```bash
# Generate Prisma client
npx prisma generate

# Push schema to database
npx prisma db push

# Open Prisma Studio (GUI for database)
npx prisma studio
```

### After Schema Modifications

After modifying `schema.prisma`:

```bash
# Stop the dev server first
cd "path/to/pililokal-mvp"

# Regenerate Prisma client
npx prisma generate

# Sync schema to database (without migrations)
npx prisma db push

# OR create a migration
npm run db:migrate

# Restart dev server
npm run dev:turbo
```

**Troubleshooting:**
- Ensure PostgreSQL is running on `localhost:5432`
- If file permission errors occur, close any processes locking the files
- On Windows, ensure no IDE or terminal has locked the Prisma files

## 📦 Available Scripts

- `npm run dev` - Start development server (webpack)
- `npm run dev:turbo` - Start development server with Turbopack (faster)
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier
- `npm run db:generate` - Generate Prisma client
- `npm run db:push` - Push schema to database
- `npm run db:migrate` - Create and apply migration
- `npm run db:studio` - Open Prisma Studio

## 🐳 Docker Deployment

### Development
```bash
docker-compose --profile dev up
```

### Production
```bash
docker-compose up --build
```

See [DOCKER.md](./DOCKER.md) for detailed Docker documentation.

## 🎯 Technology Stack

### Frontend Framework
| Technology | Version | Purpose |
|------------|---------|---------|
| **Next.js** | 15.0 | React framework with App Router, Server Components, and API Routes |
| **React** | 19.0 | UI library for building component-based interfaces |
| **TypeScript** | 5.7 | Type-safe JavaScript for better developer experience |

### Styling & UI Components
| Technology | Version | Purpose |
|------------|---------|---------|
| **Tailwind CSS** | 4.0 | Utility-first CSS framework for rapid UI development |
| **shadcn/ui** | Latest | Re-usable component library built on Radix UI |
| **Radix UI** | Various | Unstyled, accessible UI primitives |
| **Lucide React** | 0.476.0 | Icon library for consistent iconography |
| **Tailwind CSS Animate** | 1.0.7 | Animation utilities for Tailwind CSS |

### Database & ORM
| Technology | Version | Purpose |
|------------|---------|---------|
| **PostgreSQL** | 16 | Relational database for data persistence |
| **Prisma** | 5.22 | Next-generation ORM with type-safe queries |
| **Prisma Client** | 5.22 | Auto-generated database client |
| **@next-auth/prisma-adapter** | 1.0.7 | Prisma adapter for NextAuth.js |

### Authentication & Security
| Technology | Version | Purpose |
|------------|---------|---------|
| **NextAuth.js** | 4.24.13 | Complete authentication solution for Next.js |
| **bcryptjs** | 3.0.3 | Password hashing library for secure credential storage |
| **UUID** | 11.0.3 | Unique identifier generation |

### State Management & Forms
| Technology | Version | Purpose |
|------------|---------|---------|
| **Zustand** | 5.0.2 | Minimal state management library |
| **React Hook Form** | 7.54.1 | Performant form validation and management |
| **@hookform/resolvers** | 5.2.1 | Zod resolver for React Hook Form |
| **Zod** | 4.1.8 | TypeScript-first schema validation |

### UI Libraries & Components
| Technology | Version | Purpose |
|------------|---------|---------|
| **@dnd-kit** | Core 6.3.1 | Drag-and-drop functionality for kanban board |
| **Recharts** | 2.15.1 | Composable charting library built on React |
| **React Day Picker** | 8.10.1 | Flexible date picker component |
| **React Dropzone** | 14.3.5 | File upload with drag-and-drop support |
| **Sonner** | 1.7.1 | Toast notifications library |
| **CMDK** | 1.1.1 | Command palette component (⌘K) |

### Development Tools
| Technology | Version | Purpose |
|------------|---------|---------|
| **ESLint** | 8.48.0 | Code linting and quality enforcement |
| **Prettier** | 3.4.2 | Code formatting and consistency |
| **Husky** | 9.1.7 | Git hooks for pre-commit checks |
| **lint-staged** | 15.2.11 | Run linters on git staged files |
| **TypeScript ESLint** | 6.11.0 | TypeScript-specific ESLint rules |

### Deployment & DevOps
| Technology | Version | Purpose |
|------------|---------|---------|
| **Docker** | 3.8 | Containerization for consistent environments |
| **Docker Compose** | 3.8 | Multi-container Docker applications |
| **@sentry/nextjs** | 9.19.0 | Error tracking and performance monitoring |
| **Sharp** | 0.33.5 | Image optimization library |

### Additional Utilities
| Technology | Version | Purpose |
|------------|---------|---------|
| **date-fns** | 4.1.0 | Modern date utility library |
| **clsx** | 2.1.1 | Utility for constructing className strings |
| **tailwind-merge** | 3.0.2 | Merge Tailwind CSS classes efficiently |
| **class-variance-authority** | 0.7.1 | Type-safe utility for building component variants |
| **match-sorter** | 8.0.0 | Simple, expected, and deterministic best-match sorting |
| **sort-by** | 1.2.0 | Utility function to sort arrays by property |

### Package Management
| Technology | Version | Purpose |
|------------|---------|---------|
| **npm** | Latest | Primary package manager |
| **Bun** | Compatible | Alternative fast JavaScript runtime |
| **package-lock.json** | 2.0+ | Lockfile for deterministic installs |

### Runtime & Environment
| Technology | Version | Purpose |
|------------|---------|---------|
| **Node.js** | 18+ | JavaScript runtime environment |
| **PostCSS** | 8.4.49 | CSS transformation tool |
| **Next.js Webpack** | Built-in | Bundler and build tool |

### Architecture Patterns
- **App Router**: Next.js 15's new router for nested layouts and streaming
- **Server Components**: React components that render on the server
- **Server Actions**: Direct server function calls from React components
- **Feature-based Organization**: Code organized by feature rather than type
- **Component Composition**: Reusable, composable UI components
- **Type Safety**: End-to-end TypeScript for all code
- **RBAC Pattern**: Role + Workspace membership separation for flexible access control

## 📚 Documentation

- [DOCKER.md](./DOCKER.md) - Docker setup and deployment
- [docs/clerk_setup.md](./docs/clerk_setup.md) - Authentication setup
- [docs/erd-diagram.md](./docs/erd-diagram.md) - Database ER diagram
- [docs/nav-rbac.md](./docs/nav-rbac.md) - Navigation and RBAC configuration
- [SETUP.md](./SETUP.md) - Detailed setup instructions

## 🚧 Development

### Adding New Features
1. Create feature components in `src/features/`
2. Add database models in `prisma/schema.prisma`
3. Run `npx prisma generate` and `npx prisma db push`
4. Create API routes in `src/app/api/`
5. Add server actions in `src/lib/actions/`

### Code Style
- Use TypeScript strict mode
- Follow ESLint and Prettier configuration
- Use functional components with hooks
- Implement proper error handling
- Write descriptive commit messages

### Working with RBAC
- **Adding new roles**: Update the `Role` enum in `schema.prisma`
- **Workspace management**: Admins assign workspace memberships through the User Management UI
- **Permission checks**: Use role and workspace checks in server actions and API routes
- **Frontend protection**: Conditionally render UI based on user role and workspace access

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - The React framework
- [shadcn/ui](https://ui.shadcn.com/) - Beautifully designed components
- [Prisma](https://www.prisma.io/) - Next-generation ORM
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework

## 📞 Support

For support, email [your-email] or open an issue in the GitHub repository.

---

**Built with ❤️ for modern project management**
