export const icon = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' +
  '<rect width="64" height="64" rx="15" fill="#14172d"/>' +
  '<circle cx="49" cy="15" r="5" fill="#f3ead0"/>' +
  '<rect x="10" y="20" width="44" height="30" rx="4" fill="#e8ecf8"/>' +
  '<path d="M10.5 22 32 38l21.5-16" fill="#cfd5ea" stroke="#b6bdd8" stroke-width="1.5" stroke-linejoin="round"/>' +
  '<circle cx="32" cy="37" r="8.5" fill="#b8322a"/>' +
  '<circle cx="32" cy="37" r="5" fill="none" stroke="#e98f7f" stroke-width="1.4"/></svg>';

export const manifest = JSON.stringify({
  name:'kobekar · সময়ের খামে চিঠি',
  short_name:'kobekar',
  description:'আজ লেখো, কোনো একদিন খুলবে।',
  lang:'bn',
  start_url:'/',
  display:'standalone',
  background_color:'#11142a',
  theme_color:'#11142a',
  icons:[{src:'/icon.svg', sizes:'any', type:'image/svg+xml', purpose:'any'}],
});
