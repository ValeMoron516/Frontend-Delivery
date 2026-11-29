// En desarrollo se conecta directamente al backend local, sin proxy intermedio.
// El backend permite http://localhost:5040 en delivery.cors.origins.
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080'
};
