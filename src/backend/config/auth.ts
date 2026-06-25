function getSecret(name: string, fallback: string): string {
  const value = process.env[name];

  if (value) {
    return value;
  }

  if (process.env.NODE_ENV === 'production') {
    throw new Error(`${name} deve ser configurado em producao.`);
  }

  return fallback;
}

export const jwtConfig = {
  secret: getSecret('JWT_SECRET', 'dev-secret'),
  expiresIn: process.env.JWT_EXPIRES_IN || '15m',
};

export const sessionConfig = {
  secret: getSecret('SESSION_SECRET', 'dev-session-secret'),
  refreshExpiresIn: process.env.REFRESH_EXPIRES_IN || '7d',
};

export const authConfig = {
  exigirJwt: process.env.NODE_ENV !== 'test',
};
