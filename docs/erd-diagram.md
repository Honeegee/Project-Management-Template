# Pililokal MVP - Entity Relationship Diagram (ERD)

## Overview
This document contains the Entity Relationship Diagram (ERD) for the Pililokal MVP application, based on the Prisma schema.

## Mermaid ERD Diagram

```mermaid
erDiagram
    %% Enums
    Role {
        string ADMIN
        string REGULAR
    }
    
    TaskStatus {
        string TODO
        string IN_PROGRESS
        string DONE
    }
    
    Workspace {
        string LVS
        string PILILOKAL
    }

    %% Entities
    User {
        string id PK
        string name
        string email UK
        datetime emailVerified
        string password
        string image
        Role role
        datetime createdAt
        datetime updatedAt
    }
    
    Account {
        string id PK
        string userId FK
        string type
        string provider
        string providerAccountId
        text refresh_token
        text access_token
        int expires_at
        string token_type
        string scope
        text id_token
        string session_state
    }
    
    Session {
        string id PK
        string sessionToken UK
        string userId FK
        datetime expires
    }
    
    VerificationToken {
        string identifier
        string token UK
        datetime expires
    }
    
    Task {
        string id PK
        string title
        text description
        TaskStatus status
        Workspace workspace
        datetime dueDate
        string createdById FK
        string assigneeId FK
        datetime createdAt
        datetime updatedAt
    }
    
    Client {
        string id PK
        string name
        string email
        string phone
        string[] tags
        string location
        text notes
        string createdById FK
        datetime createdAt
        datetime updatedAt
    }
    
    Asset {
        string id PK
        string name
        string fileUrl
        string clientId FK
        string createdById FK
        datetime createdAt
    }

    %% Relationships
    User ||--o{ Account : "has"
    User ||--o{ Session : "has"
    User ||--o{ Task : "creates"
    User ||--o{ Task : "assigned_to"
    User ||--o{ Client : "creates"
    User ||--o{ Asset : "creates"
    
    Account }o--|| User : "belongs_to"
    Session }o--|| User : "belongs_to"
    
    Task }o--|| User : "created_by"
    Task }o--o| User : "assigned_to"
    
    Client }o--|| User : "created_by"
    Client ||--o{ Asset : "has"
    
    Asset }o--|| Client : "belongs_to"
    Asset }o--|| User : "created_by"
```

## Entity Details

### User
The central entity representing application users.
- **Primary Key**: `id` (String, cuid)
- **Unique Constraints**: `email`
- **Relationships**:
  - One-to-many with `Account`
  - One-to-many with `Session`
  - One-to-many with `Task` (as creator)
  - One-to-many with `Task` (as assignee)
  - One-to-many with `Client`
  - One-to-many with `Asset`

### Account
OAuth account information for users.
- **Primary Key**: `id` (String, cuid)
- **Unique Constraints**: `[provider, providerAccountId]`
- **Foreign Key**: `userId` references `User.id`

### Session
User session management.
- **Primary Key**: `id` (String, cuid)
- **Unique Constraints**: `sessionToken`
- **Foreign Key**: `userId` references `User.id`

### VerificationToken
Email verification tokens.
- **Composite Unique**: `[identifier, token]`

### Task
Project tasks with status tracking.
- **Primary Key**: `id` (String, cuid)
- **Foreign Keys**: 
  - `createdById` references `User.id`
  - `assigneeId` references `User.id` (nullable)
- **Indexes**: `createdById`, `assigneeId`, `workspace`, `status`

### Client
Client/customer information.
- **Primary Key**: `id` (String, cuid)
- **Foreign Key**: `createdById` references `User.id`
- **Indexes**: `createdById`, `tags`

### Asset
Files and assets associated with clients.
- **Primary Key**: `id` (String, cuid)
- **Foreign Keys**:
  - `clientId` references `Client.id`
  - `createdById` references `User.id`
- **Index**: `clientId`

## Enum Definitions

### Role
- `ADMIN`: Administrator privileges
- `REGULAR`: Regular user privileges

### TaskStatus
- `TODO`: Task not yet started
- `IN_PROGRESS`: Task in progress
- `DONE`: Task completed

### Workspace
- `LVS`: LVS workspace
- `PILILOKAL`: Pililokal workspace

## Relationship Cardinality

| Relationship | Type | Description |
|--------------|------|-------------|
| User ↔ Account | 1:N | One user can have multiple OAuth accounts |
| User ↔ Session | 1:N | One user can have multiple sessions |
| User ↔ Task (creator) | 1:N | One user can create multiple tasks |
| User ↔ Task (assignee) | 1:N | One user can be assigned multiple tasks |
| User ↔ Client | 1:N | One user can create multiple clients |
| User ↔ Asset | 1:N | One user can create multiple assets |
| Client ↔ Asset | 1:N | One client can have multiple assets |

## Database Schema Notes
- All tables use snake_case naming convention (`@@map`)
- Timestamps: `created_at`, `updated_at` (auto-managed)
- Soft deletes: Not implemented
- Cascading deletes configured for referential integrity
- Text fields use `@db.Text` for PostgreSQL compatibility

## Visual Representation
To view this diagram visually:
1. Copy the Mermaid code above
2. Paste into [Mermaid Live Editor](https://mermaid.live/)
3. Or use VS Code with Mermaid extension

## Export Options
This ERD can be exported to:
- PNG/SVG via Mermaid CLI
- PDF via browser print
- PlantUML format (alternative)