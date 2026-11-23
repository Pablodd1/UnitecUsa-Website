export default function robots() {
  const baseUrl = 'https://unitecusadesign.com';

  return {
    rules: [
      {
        userAgent: [
          'Googlebot',
          'Bingbot',
          'GPTBot',
          'OAI-SearchBot',
          'Google-Extended',
          'PerplexityBot',
          'ClaudeBot',
          'Applebot',
        ],
        allow: '/',
        disallow: ['/api/', '/carrito/', '/pagar/', '/admin/'],
      },
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/carrito/', '/pagar/', '/admin/'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
