# Prisma Windows Workaround

## The Problem
On Windows, Prisma often encounters EPERM (permission) errors when trying to rename temporary query engine files during `prisma generate`. This is typically caused by:
- Antivirus software locking files
- Windows Defender real-time protection
- File system permissions
- Other processes holding file locks

## Solution Implemented

### 1. Modified Build Scripts
- **`npm run build`**: Now only runs `next build` (without `prisma generate`)
- **`npm run build:full`**: Runs `prisma generate && next build` (use when you need to regenerate Prisma client)

### 2. Updated Pre-push Hook
The `.husky/pre-push` hook now:
- Detects Windows environment
- On Windows: Runs only `next build` (skips `prisma generate`)
- On Unix: Runs the full build
- This prevents git push failures due to Prisma file permission issues

### 3. Manual Prisma Generation
When you need to update the Prisma client (after schema changes):
```bash
npx prisma generate
# or
npm run db:generate
```

## Workflow for Windows Developers

### Normal Development
1. Run `npm run dev` - development server starts
2. Make code changes
3. Commit and push - pre-push hook runs `next build` only

### When Prisma Schema Changes
1. Update `prisma/schema.prisma`
2. Run `npx prisma generate` manually
3. Test your changes
4. Commit and push

### Building for Production
```bash
# Option 1: If Prisma client is already generated
npm run build

# Option 2: If you need to regenerate Prisma client
npm run build:full
```

## Why This Works
The Prisma client only needs to be regenerated when:
- The Prisma schema changes
- Prisma version is updated
- Database models are modified

For most day-to-day development, the existing Prisma client works fine, so we can skip the problematic `prisma generate` step during builds.

## Additional Tips

### If You Encounter File Lock Issues
```bash
# Kill any Node processes that might be locking files
taskkill /F /IM node.exe

# Delete the Prisma client directory
rmdir /s /q node_modules\.prisma\client

# Regenerate Prisma client
npx prisma generate
```

### Adding to .gitignore
Ensure these are in your `.gitignore`:
```
node_modules/.prisma/client/query_engine-*
node_modules/.prisma/client/libquery_engine-*
```

### Disable Antivirus for Development (Optional)
If problems persist, consider adding your project directory to Windows Defender exclusions:
1. Open Windows Security
2. Virus & threat protection → Manage settings
3. Add exclusions → Add folder exclusion
4. Select your project directory (`C:\VSCODEprojects\Pili`)