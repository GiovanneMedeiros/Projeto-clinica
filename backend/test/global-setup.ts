import { execSync } from 'child_process';
import './setup-env';

// Roda uma vez, antes dos testes: cria as tabelas no banco de testes.
// Fica aqui, e não no package.json, para funcionar no Windows, no Mac e no Linux
export default function globalSetup() {
  execSync('npx prisma migrate deploy', { stdio: 'inherit' });
}
