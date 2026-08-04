import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const publicDir = path.resolve('public');
const iconsDir = path.resolve('public/icons');
const screenshotsDir = path.resolve('public/screenshots');

if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}
if (!fs.existsSync(screenshotsDir)) {
  fs.mkdirSync(screenshotsDir, { recursive: true });
}

// Helper SVG Generator for FlowFinance App Icon
function generateIconSVG(size, isMaskable = false) {
  const padding = isMaskable ? size * 0.15 : 0;
  const contentSize = size - padding * 2;
  const rx = isMaskable ? 0 : size * 0.22;

  return `
  <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#4f46e5"/>
        <stop offset="50%" stop-color="#3730a3"/>
        <stop offset="100%" stop-color="#09090b"/>
      </linearGradient>
      <linearGradient id="cardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#818cf8"/>
        <stop offset="100%" stop-color="#4f46e5"/>
      </linearGradient>
      <linearGradient id="accentGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#34d399"/>
        <stop offset="100%" stop-color="#10b981"/>
      </linearGradient>
      <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#4f46e5" flood-opacity="0.5"/>
      </filter>
    </defs>

    <!-- Background -->
    <rect x="0" y="0" width="${size}" height="${size}" rx="${rx}" fill="url(#bgGrad)" />

    <!-- Icon Graphic within safe area -->
    <g transform="translate(${padding}, ${padding}) scale(${contentSize / 512})">
      <!-- Glow background circle -->
      <circle cx="256" cy="256" r="180" fill="#6366f1" opacity="0.15" />
      
      <!-- Wallet Base / Card Stack -->
      <rect x="112" y="160" width="288" height="200" rx="32" fill="#1e1b4b" opacity="0.8" />
      <rect x="96" y="180" width="320" height="210" rx="32" fill="url(#cardGrad)" filter="url(#glow)" />
      
      <!-- Wallet Flap & Accent -->
      <path d="M 96 230 L 416 230 C 416 230 416 200 384 180 L 128 180 C 96 200 96 230 96 230 Z" fill="#312e81" opacity="0.4" />
      
      <!-- Card Strip / Magnetic Stripe -->
      <rect x="96" y="220" width="320" height="36" fill="#1e1b4b" opacity="0.6" />
      
      <!-- Currency / Growth Symbol (Wavy arrow up & dots) -->
      <path d="M 160 330 C 200 330, 220 280, 260 280 C 300 280, 320 310, 360 250" 
            stroke="url(#accentGrad)" stroke-width="24" stroke-linecap="round" stroke-linejoin="round" fill="none" />
      <polygon points="360,250 335,255 355,275" fill="#10b981" />

      <!-- Metallic Lock / Coin emblem -->
      <circle cx="340" cy="325" r="22" fill="#fbbf24" />
      <circle cx="340" cy="325" r="12" fill="#d97706" />

      <!-- Decorative sparkle -->
      <path d="M 160 270 L 165 285 L 180 290 L 165 295 L 160 310 L 155 295 L 140 290 L 155 285 Z" fill="#ffffff" opacity="0.9"/>
    </g>
  </svg>
  `;
}

// Favicon SVG template (simplified clean logo)
function generateFaviconSVG() {
  return `
  <svg width="64" height="64" viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg">
    <rect width="64" height="64" rx="16" fill="#4f46e5"/>
    <path d="M 14 38 C 22 38, 28 28, 36 28 C 42 28, 46 32, 50 22" stroke="#10b981" stroke-width="5" stroke-linecap="round" fill="none"/>
    <polygon points="50,22 42,23 48,29" fill="#10b981"/>
    <circle cx="20" cy="22" r="4" fill="#ffffff"/>
  </svg>
  `;
}

// Desktop Screenshot SVG (1280x720)
function generateDesktopScreenshotSVG() {
  return `
  <svg width="1280" height="720" viewBox="0 0 1280 720" xmlns="http://www.w3.org/2000/svg">
    <!-- Background Dark Canvas -->
    <rect width="1280" height="720" fill="#09090b" />

    <!-- Top App Header -->
    <rect width="1280" height="64" fill="#121215" />
    <line x1="0" y1="64" x2="1280" y2="64" stroke="#27272a" stroke-width="1" />

    <!-- Header Logo & Brand -->
    <rect x="32" y="16" width="32" height="32" rx="8" fill="#4f46e5" />
    <text x="76" y="38" font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" font-weight="700" font-size="20" fill="#ffffff">FlowFinance</text>
    <text x="210" y="38" font-family="sans-serif" font-size="12" fill="#a1a1aa">Controle Financeiro</text>

    <!-- Header Month Navigation -->
    <rect x="520" y="16" width="240" height="32" rx="8" fill="#18181b" stroke="#27272a" stroke-width="1" />
    <text x="640" y="37" font-family="sans-serif" font-weight="600" font-size="13" fill="#e4e4e7" text-anchor="middle">Agosto de 2026</text>

    <!-- Header User / Actions -->
    <rect x="1100" y="16" width="148" height="32" rx="8" fill="#4f46e5" />
    <text x="1174" y="37" font-family="sans-serif" font-weight="600" font-size="13" fill="#ffffff" text-anchor="middle">+ Novo Lançamento</text>

    <!-- Main Content Container -->
    <!-- Metric Cards Grid -->
    <!-- Card 1: Saldo Total -->
    <rect x="32" y="96" width="384" height="130" rx="16" fill="#18181b" stroke="#27272a" stroke-width="1" />
    <text x="56" y="128" font-family="sans-serif" font-size="13" fill="#a1a1aa">Saldo Total</text>
    <text x="56" y="168" font-family="sans-serif" font-weight="800" font-size="28" fill="#6366f1">R$ 8.170,00</text>
    <text x="56" y="198" font-family="sans-serif" font-size="12" fill="#10b981">+18.5% em relação ao mês anterior</text>

    <!-- Card 2: Receitas -->
    <rect x="448" y="96" width="384" height="130" rx="16" fill="#18181b" stroke="#27272a" stroke-width="1" />
    <text x="472" y="128" font-family="sans-serif" font-size="13" fill="#a1a1aa">Receitas do Mês</text>
    <text x="472" y="168" font-family="sans-serif" font-weight="800" font-size="28" fill="#10b981">R$ 12.450,00</text>
    <text x="472" y="198" font-family="sans-serif" font-size="12" fill="#a1a1aa">3 entradas confirmadas</text>

    <!-- Card 3: Despesas -->
    <rect x="864" y="96" width="384" height="130" rx="16" fill="#18181b" stroke="#27272a" stroke-width="1" />
    <text x="888" y="128" font-family="sans-serif" font-size="13" fill="#a1a1aa">Despesas do Mês</text>
    <text x="888" y="168" font-family="sans-serif" font-weight="800" font-size="28" fill="#f43f5e">R$ 4.280,00</text>
    <text x="888" y="198" font-family="sans-serif" font-size="12" fill="#a1a1aa">14 lançamentos registrados</text>

    <!-- Lower Section: Chart & Recent Transactions -->
    <!-- Left: Financial Chart -->
    <rect x="32" y="250" width="700" height="430" rx="16" fill="#18181b" stroke="#27272a" stroke-width="1" />
    <text x="56" y="285" font-family="sans-serif" font-weight="700" font-size="16" fill="#ffffff">Evolução Mensal</text>
    
    <!-- Chart Grid & Bars -->
    <line x1="56" y1="620" x2="680" y2="620" stroke="#27272a" stroke-width="1" />
    <line x1="56" y1="520" x2="680" y2="520" stroke="#27272a" stroke-dasharray="4 4" stroke-width="1" />
    <line x1="56" y1="420" x2="680" y2="420" stroke="#27272a" stroke-dasharray="4 4" stroke-width="1" />
    <line x1="56" y1="320" x2="680" y2="320" stroke="#27272a" stroke-dasharray="4 4" stroke-width="1" />

    <!-- Bar Group 1 -->
    <rect x="100" y="380" width="36" height="240" rx="6" fill="#10b981" />
    <rect x="144" y="480" width="36" height="140" rx="6" fill="#f43f5e" />
    <text x="140" y="645" font-family="sans-serif" font-size="12" fill="#a1a1aa" text-anchor="middle">Mai</text>

    <!-- Bar Group 2 -->
    <rect x="240" y="350" width="36" height="270" rx="6" fill="#10b981" />
    <rect x="284" y="460" width="36" height="160" rx="6" fill="#f43f5e" />
    <text x="280" y="645" font-family="sans-serif" font-size="12" fill="#a1a1aa" text-anchor="middle">Jun</text>

    <!-- Bar Group 3 -->
    <rect x="380" y="320" width="36" height="300" rx="6" fill="#10b981" />
    <rect x="424" y="490" width="36" height="130" rx="6" fill="#f43f5e" />
    <text x="420" y="645" font-family="sans-serif" font-size="12" fill="#a1a1aa" text-anchor="middle">Jul</text>

    <!-- Bar Group 4 (Current) -->
    <rect x="520" y="300" width="36" height="320" rx="6" fill="#10b981" />
    <rect x="564" y="510" width="36" height="110" rx="6" fill="#f43f5e" />
    <text x="560" y="645" font-family="sans-serif" font-weight="700" font-size="12" fill="#6366f1" text-anchor="middle">Ago</text>

    <!-- Right: Recent Transactions List -->
    <rect x="752" y="250" width="496" height="430" rx="16" fill="#18181b" stroke="#27272a" stroke-width="1" />
    <text x="776" y="285" font-family="sans-serif" font-weight="700" font-size="16" fill="#ffffff">Últimos Lançamentos</text>

    <!-- Item 1 -->
    <rect x="776" y="310" width="448" height="64" rx="12" fill="#27272a" opacity="0.6" />
    <circle cx="808" cy="342" r="18" fill="#10b981" opacity="0.2" />
    <text x="808" y="347" font-family="sans-serif" font-size="14" fill="#10b981" text-anchor="middle">↓</text>
    <text x="840" y="338" font-family="sans-serif" font-weight="600" font-size="14" fill="#ffffff">Salário Mensal</text>
    <text x="840" y="356" font-family="sans-serif" font-size="12" fill="#a1a1aa">Empresa • 01/08/2026</text>
    <text x="1200" y="347" font-family="sans-serif" font-weight="700" font-size="14" fill="#10b981" text-anchor="end">+ R$ 10.500,00</text>

    <!-- Item 2 -->
    <rect x="776" y="386" width="448" height="64" rx="12" fill="#27272a" opacity="0.6" />
    <circle cx="808" cy="418" r="18" fill="#f43f5e" opacity="0.2" />
    <text x="808" y="423" font-family="sans-serif" font-size="14" fill="#f43f5e" text-anchor="middle">↑</text>
    <text x="840" y="414" font-family="sans-serif" font-weight="600" font-size="14" fill="#ffffff">Supermercado Carrefour</text>
    <text x="840" y="432" font-family="sans-serif" font-size="12" fill="#a1a1aa">Alimentação • 03/08/2026</text>
    <text x="1200" y="423" font-family="sans-serif" font-weight="700" font-size="14" fill="#f43f5e" text-anchor="end">- R$ 684,50</text>

    <!-- Item 3 -->
    <rect x="776" y="462" width="448" height="64" rx="12" fill="#27272a" opacity="0.6" />
    <circle cx="808" cy="494" r="18" fill="#f43f5e" opacity="0.2" />
    <text x="808" y="499" font-family="sans-serif" font-size="14" fill="#f43f5e" text-anchor="middle">↑</text>
    <text x="840" y="490" font-family="sans-serif" font-weight="600" font-size="14" fill="#ffffff">Posto Shell - Combustível</text>
    <text x="840" y="508" font-family="sans-serif" font-size="12" fill="#a1a1aa">Transporte • 04/08/2026</text>
    <text x="1200" y="499" font-family="sans-serif" font-weight="700" font-size="14" fill="#f43f5e" text-anchor="end">- R$ 220,00</text>

    <!-- Item 4 -->
    <rect x="776" y="538" width="448" height="64" rx="12" fill="#27272a" opacity="0.6" />
    <circle cx="808" cy="570" r="18" fill="#10b981" opacity="0.2" />
    <text x="808" y="575" font-family="sans-serif" font-size="14" fill="#10b981" text-anchor="middle">↓</text>
    <text x="840" y="566" font-family="sans-serif" font-weight="600" font-size="14" fill="#ffffff">Rendimento de Investimentos</text>
    <text x="840" y="584" font-family="sans-serif" font-size="12" fill="#a1a1aa">Investimentos • 04/08/2026</text>
    <text x="1200" y="575" font-family="sans-serif" font-weight="700" font-size="14" fill="#10b981" text-anchor="end">+ R$ 1.950,00</text>
  </svg>
  `;
}

// Mobile Screenshot SVG (720x1280)
function generateMobileScreenshotSVG() {
  return `
  <svg width="720" height="1280" viewBox="0 0 720 1280" xmlns="http://www.w3.org/2000/svg">
    <!-- Background Dark Canvas -->
    <rect width="720" height="1280" fill="#09090b" />

    <!-- Status Bar / Top Header -->
    <rect width="720" height="96" fill="#121215" />
    <rect x="24" y="28" width="40" height="40" rx="10" fill="#4f46e5" />
    <text x="80" y="54" font-family="sans-serif" font-weight="700" font-size="22" fill="#ffffff">FlowFinance</text>
    <text x="80" y="72" font-family="sans-serif" font-size="13" fill="#a1a1aa">Gestão Financeira PWA</text>

    <!-- Action Button Top Right -->
    <rect x="520" y="32" width="176" height="40" rx="12" fill="#4f46e5" />
    <text x="608" y="57" font-family="sans-serif" font-weight="600" font-size="14" fill="#ffffff" text-anchor="middle">+ Lançamento</text>

    <!-- Month Selector Bar -->
    <rect x="24" y="116" width="672" height="48" rx="14" fill="#18181b" stroke="#27272a" stroke-width="1" />
    <text x="360" y="146" font-family="sans-serif" font-weight="700" font-size="16" fill="#ffffff" text-anchor="middle">📅 Agosto de 2026</text>

    <!-- Main Balance Card -->
    <rect x="24" y="184" width="672" height="200" rx="24" fill="url(#mobileCardGrad)" />
    <defs>
      <linearGradient id="mobileCardGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#312e81"/>
        <stop offset="100%" stop-color="#1e1b4b"/>
      </linearGradient>
    </defs>
    <text x="56" y="232" font-family="sans-serif" font-size="15" fill="#a5b4fc">Saldo Atual em Conta</text>
    <text x="56" y="288" font-family="sans-serif" font-weight="800" font-size="42" fill="#ffffff">R$ 8.170,00</text>
    
    <!-- Mini metrics inside balance card -->
    <rect x="56" y="312" width="270" height="48" rx="10" fill="#ffffff" opacity="0.08" />
    <text x="72" y="342" font-family="sans-serif" font-size="13" fill="#34d399">▲ Receitas: R$ 12.450</text>

    <rect x="342" y="312" width="270" height="48" rx="10" fill="#ffffff" opacity="0.08" />
    <text x="358" y="342" font-family="sans-serif" font-size="13" fill="#f87171">▼ Despesas: R$ 4.280</text>

    <!-- Quick Navigation Tabs -->
    <rect x="24" y="408" width="672" height="56" rx="16" fill="#18181b" stroke="#27272a" opacity="0.9" />
    <rect x="32" y="416" width="150" height="40" rx="12" fill="#4f46e5" />
    <text x="107" y="441" font-family="sans-serif" font-weight="700" font-size="14" fill="#ffffff" text-anchor="middle">Dashboard</text>
    <text x="260" y="441" font-family="sans-serif" font-size="14" fill="#a1a1aa" text-anchor="middle">Extrato</text>
    <text x="420" y="441" font-family="sans-serif" font-size="14" fill="#a1a1aa" text-anchor="middle">Recorrentes</text>
    <text x="580" y="441" font-family="sans-serif" font-size="14" fill="#a1a1aa" text-anchor="middle">Relatórios</text>

    <!-- Transactions Section -->
    <text x="24" y="504" font-family="sans-serif" font-weight="700" font-size="20" fill="#ffffff">Histórico Recente</text>

    <!-- Transaction 1 -->
    <rect x="24" y="528" width="672" height="90" rx="18" fill="#18181b" stroke="#27272a" stroke-width="1" />
    <circle cx="72" cy="573" r="24" fill="#10b981" opacity="0.2" />
    <text x="72" y="580" font-family="sans-serif" font-weight="700" font-size="18" fill="#10b981" text-anchor="middle">↓</text>
    <text x="116" y="563" font-family="sans-serif" font-weight="700" font-size="17" fill="#ffffff">Salário Mensal</text>
    <text x="116" y="588" font-family="sans-serif" font-size="13" fill="#a1a1aa">Empresa • Entrada • Hoje</text>
    <text x="664" y="573" font-family="sans-serif" font-weight="800" font-size="18" fill="#10b981" text-anchor="end">+ R$ 10.500,00</text>

    <!-- Transaction 2 -->
    <rect x="24" y="634" width="672" height="90" rx="18" fill="#18181b" stroke="#27272a" stroke-width="1" />
    <circle cx="72" cy="679" r="24" fill="#f43f5e" opacity="0.2" />
    <text x="72" y="686" font-family="sans-serif" font-weight="700" font-size="18" fill="#f43f5e" text-anchor="middle">↑</text>
    <text x="116" y="669" font-family="sans-serif" font-weight="700" font-size="17" fill="#ffffff">Supermercado</text>
    <text x="116" y="694" font-family="sans-serif" font-size="13" fill="#a1a1aa">Alimentação • Hoje</text>
    <text x="664" y="679" font-family="sans-serif" font-weight="800" font-size="18" fill="#f43f5e" text-anchor="end">- R$ 684,50</text>

    <!-- Transaction 3 -->
    <rect x="24" y="740" width="672" height="90" rx="18" fill="#18181b" stroke="#27272a" stroke-width="1" />
    <circle cx="72" cy="785" r="24" fill="#f43f5e" opacity="0.2" />
    <text x="72" y="792" font-family="sans-serif" font-weight="700" font-size="18" fill="#f43f5e" text-anchor="middle">↑</text>
    <text x="116" y="775" font-family="sans-serif" font-weight="700" font-size="17" fill="#ffffff">Posto Shell - Gasolina</text>
    <text x="116" y="800" font-family="sans-serif" font-size="13" fill="#a1a1aa">Transporte • Ontem</text>
    <text x="664" y="785" font-family="sans-serif" font-weight="800" font-size="18" fill="#f43f5e" text-anchor="end">- R$ 220,00</text>

    <!-- Transaction 4 -->
    <rect x="24" y="846" width="672" height="90" rx="18" fill="#18181b" stroke="#27272a" stroke-width="1" />
    <circle cx="72" cy="891" r="24" fill="#f43f5e" opacity="0.2" />
    <text x="72" y="898" font-family="sans-serif" font-weight="700" font-size="18" fill="#f43f5e" text-anchor="middle">↑</text>
    <text x="116" y="881" font-family="sans-serif" font-weight="700" font-size="17" fill="#ffffff">Assinatura Netflix</text>
    <text x="116" y="906" font-family="sans-serif" font-size="13" fill="#a1a1aa">Lazer • Recorrente</text>
    <text x="664" y="891" font-family="sans-serif" font-weight="800" font-size="18" fill="#f43f5e" text-anchor="end">- R$ 55,90</text>

    <!-- Bottom Navigation Bar for Mobile -->
    <rect y="1180" width="720" height="100" fill="#121215" />
    <line x1="0" y1="1180" x2="720" y2="1180" stroke="#27272a" stroke-width="1" />
    <text x="90" y="1235" font-family="sans-serif" font-weight="700" font-size="14" fill="#6366f1" text-anchor="middle">Dashboard</text>
    <text x="270" y="1235" font-family="sans-serif" font-size="14" fill="#a1a1aa" text-anchor="middle">Lançamentos</text>
    <text x="450" y="1235" font-family="sans-serif" font-size="14" fill="#a1a1aa" text-anchor="middle">Metas</text>
    <text x="630" y="1235" font-family="sans-serif" font-size="14" fill="#a1a1aa" text-anchor="middle">Perfil</text>
  </svg>
  `;
}

async function run() {
  console.log('Generating PWA Icons, Favicons and Screenshots...');

  const sizes = [72, 96, 128, 144, 152, 180, 192, 384, 512, 1024];

  // 1. Generate Standard Icons
  for (const size of sizes) {
    const svg = generateIconSVG(size, false);
    const buffer = await sharp(Buffer.from(svg)).png().toBuffer();
    
    // Save into public/icons/icon-{size}x{size}.png
    fs.writeFileSync(path.join(iconsDir, `icon-${size}x${size}.png`), buffer);
    console.log(`✓ Generated public/icons/icon-${size}x${size}.png`);

    // Backwards compatibility roots
    if (size === 192) {
      fs.writeFileSync(path.join(publicDir, 'icon-192.png'), buffer);
      console.log('✓ Generated public/icon-192.png');
    }
    if (size === 512) {
      fs.writeFileSync(path.join(publicDir, 'icon-512.png'), buffer);
      console.log('✓ Generated public/icon-512.png');
    }
    if (size === 180) {
      fs.writeFileSync(path.join(publicDir, 'apple-touch-icon.png'), buffer);
      console.log('✓ Generated public/apple-touch-icon.png');
    }
  }

  // 2. Generate Maskable Icons
  const maskableSizes = [192, 512];
  for (const size of maskableSizes) {
    const svg = generateIconSVG(size, true);
    const buffer = await sharp(Buffer.from(svg)).png().toBuffer();
    fs.writeFileSync(path.join(iconsDir, `icon-${size}x${size}-maskable.png`), buffer);
    console.log(`✓ Generated public/icons/icon-${size}x${size}-maskable.png`);
  }

  // 3. Generate Favicons
  const faviconSvg = generateFaviconSVG();
  fs.writeFileSync(path.join(publicDir, 'favicon.svg'), faviconSvg);
  console.log('✓ Generated public/favicon.svg');

  const faviconSizes = [16, 32, 48];
  for (const size of faviconSizes) {
    const buffer = await sharp(Buffer.from(faviconSvg)).resize(size, size).png().toBuffer();
    fs.writeFileSync(path.join(publicDir, `favicon-${size}x${size}.png`), buffer);
    console.log(`✓ Generated public/favicon-${size}x${size}.png`);
  }

  // Create favicon.ico (32x32 PNG renamed or multi-size)
  const icoBuffer = await sharp(Buffer.from(faviconSvg)).resize(32, 32).png().toBuffer();
  fs.writeFileSync(path.join(publicDir, 'favicon.ico'), icoBuffer);
  console.log('✓ Generated public/favicon.ico');

  // 4. Generate Screenshots
  const desktopSvg = generateDesktopScreenshotSVG();
  const desktopBuffer = await sharp(Buffer.from(desktopSvg)).png().toBuffer();
  fs.writeFileSync(path.join(screenshotsDir, 'desktop.png'), desktopBuffer);
  console.log('✓ Generated public/screenshots/desktop.png (1280x720)');

  const mobileSvg = generateMobileScreenshotSVG();
  const mobileBuffer = await sharp(Buffer.from(mobileSvg)).png().toBuffer();
  fs.writeFileSync(path.join(screenshotsDir, 'mobile.png'), mobileBuffer);
  console.log('✓ Generated public/screenshots/mobile.png (720x1280)');

  console.log('🎉 All PWA assets generated successfully!');
}

run().catch((err) => {
  console.error('Error generating assets:', err);
  process.exit(1);
});
