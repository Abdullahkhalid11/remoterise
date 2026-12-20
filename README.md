# RemoteRise (frontend, demo mode)

Run:  npm install  then  npm run dev   (opens http://localhost:5173)
Stop: Ctrl+C.   Build check: npm run build

Demo logins (browser-only, NOT secure):
- Super admin:  admin@remoterise.demo / admin123
- Contributor:  partner@remoterise.demo / partner123

Data is stored in your browser (localStorage). All seeded jobs are fictional demonstration data.
Data layer: src/lib/store.ts. Auth: src/contexts/AuthContext.tsx. Both get replaced by Supabase later.
