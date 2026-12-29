// Os testes apagam dados, então usam sempre o banco de testes (porta 5433)
process.env.DATABASE_URL =
  'postgresql://clinica:clinica@localhost:5433/clinica_test';
