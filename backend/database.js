const { createClient } = require('@libsql/client');
const bcrypt = require('bcryptjs');
const path = require('path');

// Produção: Turso (TURSO_DATABASE_URL + TURSO_AUTH_TOKEN). Local: arquivo SQLite.
const client = createClient({
  url: process.env.TURSO_DATABASE_URL || `file:${path.join(__dirname, 'sport_store.db')}`,
  authToken: process.env.TURSO_AUTH_TOKEN,
});

// Mesma interface do better-sqlite3 (prepare().get/all/run), porém assíncrona.
const db = {
  prepare(sql) {
    // libSQL rejeita undefined; o better-sqlite3 gravava NULL nesses casos
    const exec = (args) => client.execute({ sql, args: args.map(a => (a === undefined ? null : a)) });
    return {
      async get(...args) { return (await exec(args)).rows[0]; },
      async all(...args) { return (await exec(args)).rows; },
      async run(...args) {
        const r = await exec(args);
        return { changes: r.rowsAffected, lastInsertRowid: r.lastInsertRowid != null ? Number(r.lastInsertRowid) : undefined };
      },
    };
  },
};

async function initDatabase() {
  await client.execute('PRAGMA foreign_keys = ON');
  await client.executeMultiple(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT DEFAULT 'customer',
      phone TEXT,
      cpf TEXT,
      birth_date TEXT,
      active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS addresses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      label TEXT DEFAULT 'Principal',
      cep TEXT,
      street TEXT,
      number TEXT,
      complement TEXT,
      neighborhood TEXT,
      city TEXT,
      state TEXT,
      is_default INTEGER DEFAULT 0,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT,
      image TEXT,
      icon TEXT,
      active INTEGER DEFAULT 1,
      order_index INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      code TEXT UNIQUE,
      name TEXT NOT NULL,
      description TEXT,
      category_id INTEGER,
      price REAL NOT NULL,
      sale_price REAL,
      stock INTEGER DEFAULT 0,
      brand TEXT,
      image TEXT,
      images TEXT DEFAULT '[]',
      sizes TEXT DEFAULT '[]',
      colors TEXT DEFAULT '[]',
      specifications TEXT DEFAULT '{}',
      status TEXT DEFAULT 'active',
      featured INTEGER DEFAULT 0,
      best_seller INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT UNIQUE,
      user_id INTEGER,
      status TEXT DEFAULT 'pending',
      items TEXT NOT NULL,
      subtotal REAL DEFAULT 0,
      shipping_cost REAL DEFAULT 0,
      discount REAL DEFAULT 0,
      total REAL DEFAULT 0,
      payment_method TEXT,
      payment_status TEXT DEFAULT 'pending',
      shipping_address TEXT,
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);

  await seedData();
}

async function seedData() {
  const count = await db.prepare('SELECT COUNT(*) as c FROM users').get();
  if (count.c > 0) return;

  console.log('🌱 Seeding database...');

  const adminPwd = bcrypt.hashSync('admin123', 10);
  const customerPwd = bcrypt.hashSync('123456', 10);

  await db.prepare('INSERT INTO users (name, email, password, role, phone) VALUES (?, ?, ?, ?, ?)').run(
    'Administrador', 'admin@sportstore.com.br', adminPwd, 'admin', '(11) 99999-0000'
  );
  await db.prepare('INSERT INTO users (name, email, password, role, phone) VALUES (?, ?, ?, ?, ?)').run(
    'João Silva', 'joao@email.com', customerPwd, 'customer', '(11) 98888-1234'
  );

  const cats = [
    ['Roupas de Academia', 'academia', 'Camisetas, shorts, leggings e tudo para o seu treino', 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=600&h=400&fit=crop', '💪', 1],
    ['Roupas de Futebol', 'futebol', 'Camisas, calções e acessórios para o futebol', 'https://images.unsplash.com/photo-1551958219-acbc595b4bf6?w=600&h=400&fit=crop', '⚽', 2],
    ['Camisas de Times', 'camisas-times', 'Camisas oficiais dos principais times do Brasil e do mundo', 'https://images.unsplash.com/photo-1556906918-186fccc95680?w=600&h=400&fit=crop', '🏆', 3],
    ['Tênis Esportivos', 'tenis', 'Tênis para corrida, treino e todos os esportes', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&h=400&fit=crop', '👟', 4],
    ['Bolas Esportivas', 'bolas', 'Bolas de futebol, basquete, vôlei e muito mais', 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=600&h=400&fit=crop', '🏀', 5],
    ['Acessórios', 'acessorios', 'Luvas, garrafas, mochilas e outros acessórios', 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600&h=400&fit=crop', '🎒', 6],
    ['Equipamentos', 'equipamentos', 'Equipamentos para treino em casa e na academia', 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=600&h=400&fit=crop', '🏋️', 7],
    ['Suplementos', 'suplementos', 'Whey protein, creatina, BCAA e outros suplementos', 'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=600&h=400&fit=crop', '💊', 8],
  ];
  const insC = db.prepare('INSERT INTO categories (name, slug, description, image, icon, order_index) VALUES (?, ?, ?, ?, ?, ?)');
  for (const c of cats) await insC.run(...c);

  const g = async (slug) => (await db.prepare('SELECT id FROM categories WHERE slug = ?').get(slug))?.id;

  const products = [
    // Academia
    { code: 'ACA001', name: 'Camiseta Dry Fit Performance', desc: 'Camiseta de alta performance com tecnologia dry fit, ideal para treinos intensos. Tecido leve e respirável que mantém o corpo seco durante o exercício. Disponível em várias cores e tamanhos.', cat: 'academia', price: 59.90, sale: null, stock: 50, brand: 'Sport Pro', img: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&h=500&fit=crop', feat: 1, best: 1, sizes: '["P","M","G","GG"]', colors: '["Preto","Branco","Azul","Vermelho"]' },
    { code: 'ACA002', name: 'Shorts de Compressão Pro', desc: 'Shorts de compressão profissional com tecido elástico de alta qualidade. Proporciona suporte muscular durante o treino e melhora a circulação sanguínea. Cós duplo com cordão ajustável.', cat: 'academia', price: 89.90, sale: null, stock: 35, brand: 'Sport Pro', img: 'https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=500&h=500&fit=crop', feat: 0, best: 0, sizes: '["P","M","G","GG"]', colors: '["Preto","Cinza","Azul"]' },
    { code: 'ACA003', name: 'Legging Esportiva Feminina', desc: 'Legging feminina de alta qualidade com cintura alta e tecido compressivo. Ideal para yoga, pilates e treinos em geral. Design moderno e estiloso com bolso lateral.', cat: 'academia', price: 79.90, sale: 59.90, stock: 40, brand: 'FemSport', img: 'https://images.unsplash.com/photo-1538805060514-97d9cc17730c?w=500&h=500&fit=crop', feat: 1, best: 0, sizes: '["PP","P","M","G","GG"]', colors: '["Preto","Roxo","Rosa","Verde"]' },
    { code: 'ACA004', name: 'Top Esportivo Feminino Alto Suporte', desc: 'Top esportivo com suporte de alta sustentação, ideal para corrida e treinos de alta intensidade. Alças ajustáveis e costura plana para máximo conforto. Com bojo removível.', cat: 'academia', price: 69.90, sale: null, stock: 30, brand: 'FemSport', img: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500&h=500&fit=crop', feat: 0, best: 0, sizes: '["PP","P","M","G"]', colors: '["Preto","Rosa","Azul"]' },
    // Futebol
    { code: 'FUT001', name: 'Camisa de Futebol Treino Pro', desc: 'Camisa de treino para futebol com tecido dry fit de alta qualidade. Proporciona conforto e mobilidade durante os treinos. Tecnologia de secagem rápida.', cat: 'futebol', price: 79.90, sale: null, stock: 60, brand: 'SportFut', img: 'https://images.unsplash.com/photo-1617083934551-ac1fe21df35d?w=500&h=500&fit=crop', feat: 0, best: 1, sizes: '["P","M","G","GG","XGG"]', colors: '["Azul","Verde","Vermelho","Preto"]' },
    { code: 'FUT002', name: 'Chuteira Society Pro Carbon', desc: 'Chuteira society profissional com solado de borracha de alta tração e cabedal em sintético premium. Perfeita para campos sintéticos. Palmilha anatômica para máximo conforto.', cat: 'futebol', price: 199.90, sale: 159.90, stock: 25, brand: 'SportFut', img: 'https://images.unsplash.com/photo-1543326727-cf6c39e8f84c?w=500&h=500&fit=crop', feat: 1, best: 0, sizes: '["38","39","40","41","42","43","44"]', colors: '["Preto/Dourado","Azul/Branco"]' },
    { code: 'FUT003', name: 'Meias de Futebol Pack 3 Pares', desc: 'Meias de futebol profissionais com proteção extra no tornozelo. Tecido de alta absorção e secagem rápida. Acolchoamento na planta e calcanhar. Pack com 3 pares sortidos.', cat: 'futebol', price: 49.90, sale: null, stock: 100, brand: 'SportFut', img: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=500&h=500&fit=crop', feat: 0, best: 0, sizes: '["P","M","G"]', colors: '["Branco","Preto","Azul"]' },
    { code: 'FUT004', name: 'Calção Futebol Bermuda Sport', desc: 'Calção de futebol com tecido leve e respirável. Elástico na cintura com cadarço ajustável. Bolsos laterais com fecho. Ideal para treinos e partidas.', cat: 'futebol', price: 59.90, sale: null, stock: 45, brand: 'SportFut', img: 'https://images.unsplash.com/photo-1615874959474-d609969a20ed?w=500&h=500&fit=crop', feat: 0, best: 0, sizes: '["P","M","G","GG"]', colors: '["Preto","Azul","Branco"]' },
    // Camisas de Times
    { code: 'CAM001', name: 'Camisa Flamengo Oficial 2024', desc: 'Camisa oficial do Clube de Regatas do Flamengo temporada 2024. Produto licenciado pelo clube com todos os detalhes autênticos. Tecido dry fit de alta qualidade com tecnologia de absorção de umidade.', cat: 'camisas-times', price: 299.90, sale: null, stock: 40, brand: 'Adidas', img: 'https://images.unsplash.com/photo-1580748141549-71748dbe0bdc?w=500&h=500&fit=crop', feat: 1, best: 1, sizes: '["P","M","G","GG","XGG"]', colors: '["Vermelho/Preto"]' },
    { code: 'CAM002', name: 'Camisa Corinthians Oficial 2024', desc: 'Camisa oficial do Sport Club Corinthians Paulista temporada 2024. Produto licenciado com tecido respirável e design premium. Versão home com detalhes em preto e branco.', cat: 'camisas-times', price: 289.90, sale: null, stock: 35, brand: 'Nike', img: 'https://images.unsplash.com/photo-1556906918-186fccc95680?w=500&h=500&fit=crop', feat: 0, best: 1, sizes: '["P","M","G","GG"]', colors: '["Branco/Preto"]' },
    { code: 'CAM003', name: 'Camisa Palmeiras Oficial 2024', desc: 'Camisa oficial da Sociedade Esportiva Palmeiras temporada 2024. Edição especial com detalhes premium e tecido de alta qualidade. Versão home tradicional com escudo bordado.', cat: 'camisas-times', price: 289.90, sale: 249.90, stock: 30, brand: 'Puma', img: 'https://images.unsplash.com/photo-1509027572446-af8401acfdc3?w=500&h=500&fit=crop', feat: 1, best: 0, sizes: '["P","M","G","GG"]', colors: '["Verde"]' },
    { code: 'CAM004', name: 'Camisa Santos FC Oficial 2024', desc: 'Camisa oficial do Santos Futebol Clube temporada 2024. Produto licenciado com tecido de alta qualidade. Design clássico com listras tradicionais.', cat: 'camisas-times', price: 279.90, sale: null, stock: 25, brand: 'Umbro', img: 'https://images.unsplash.com/photo-1610201429498-52f3fb42b3a1?w=500&h=500&fit=crop', feat: 0, best: 0, sizes: '["P","M","G","GG"]', colors: '["Branco"]' },
    // Tênis
    { code: 'TEN001', name: 'Tênis Running Pro Max', desc: 'Tênis para corrida com amortecimento superior e solado de alta tração. Ideal para treinos longos e corridas de rua. Cabedal em mesh respirável com suporte lateral reforçado. Drop de 10mm para melhor performance.', cat: 'tenis', price: 349.90, sale: 279.90, stock: 30, brand: 'RunMax', img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&h=500&fit=crop', feat: 1, best: 1, sizes: '["37","38","39","40","41","42","43","44"]', colors: '["Preto/Vermelho","Branco/Azul","Cinza/Verde"]' },
    { code: 'TEN002', name: 'Tênis Cross Training Elite', desc: 'Tênis multifuncional para crossfit e treinos funcionais. Sola plana para melhor estabilidade em levantamentos, lateral reforçada para movimentos laterais. Cabedal em couro sintético durável.', cat: 'tenis', price: 299.90, sale: null, stock: 20, brand: 'CrossElite', img: 'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=500&h=500&fit=crop', feat: 1, best: 0, sizes: '["38","39","40","41","42","43","44"]', colors: '["Preto","Cinza","Azul"]' },
    { code: 'TEN003', name: 'Tênis Caminhada Comfort Plus', desc: 'Tênis desenvolvido especialmente para caminhadas longas. Palmilha ortopédica e amortecimento superior para máximo conforto. Design casual e elegante para o dia a dia.', cat: 'tenis', price: 249.90, sale: null, stock: 45, brand: 'WalkPro', img: 'https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=500&h=500&fit=crop', feat: 0, best: 0, sizes: '["37","38","39","40","41","42","43"]', colors: '["Branco","Bege","Azul Marinho"]' },
    { code: 'TEN004', name: 'Tênis Futsal Speed Pro', desc: 'Tênis para futsal com solado de borracha especial para quadras polidas. Cabedal em couro sintético com reforço na ponteira. Excelente aderência e controle de bola.', cat: 'tenis', price: 219.90, sale: null, stock: 28, brand: 'SportFut', img: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=500&h=500&fit=crop', feat: 0, best: 0, sizes: '["38","39","40","41","42","43","44"]', colors: '["Preto/Azul","Branco/Verde"]' },
    // Bolas
    { code: 'BOL001', name: 'Bola de Futebol Campo Pro', desc: 'Bola de futebol de campo profissional com revestimento em poliuretano de alta durabilidade. Câmara de borracha com excelente retenção de ar. Costura termica para maior resistência.', cat: 'bolas', price: 149.90, sale: 119.90, stock: 50, brand: 'SportBall', img: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=500&h=500&fit=crop', feat: 1, best: 1, sizes: '[]', colors: '[]' },
    { code: 'BOL002', name: 'Bola de Basquete Pro Couro', desc: 'Bola de basquete profissional tamanho 7 em couro composto. Excelente grip e controle. Ideal para uso indoor e outdoor. Costura profunda para maior durabilidade.', cat: 'bolas', price: 179.90, sale: null, stock: 30, brand: 'BasketPro', img: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=500&h=500&fit=crop', feat: 0, best: 0, sizes: '[]', colors: '[]' },
    { code: 'BOL003', name: 'Bola de Vôlei Oficial', desc: 'Bola de vôlei com peso e tamanho oficiais. Revestimento em PU de alta qualidade com costura interna reforçada. Câmara de borracha para pressão uniforme.', cat: 'bolas', price: 129.90, sale: null, stock: 40, brand: 'VolleyPro', img: 'https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=500&h=500&fit=crop', feat: 0, best: 0, sizes: '[]', colors: '[]' },
    { code: 'BOL004', name: 'Bola de Futsal Max 400', desc: 'Bola de futsal com peso regulamentado para quadras. Revestimento em PU de alta durabilidade. Câmara de borracha com excelente retenção de ar e baixo ricochete.', cat: 'bolas', price: 99.90, sale: null, stock: 35, brand: 'SportBall', img: 'https://images.unsplash.com/photo-1518604666860-9ed391f76460?w=500&h=500&fit=crop', feat: 0, best: 0, sizes: '[]', colors: '[]' },
    // Acessórios
    { code: 'ACE001', name: 'Luvas de Musculação Pro Grip', desc: 'Luvas de musculação com proteção nas palmas e suporte para pulso. Material antiderrapante que proporciona melhor aderência à barra. Ideal para musculação, crossfit e calistenia.', cat: 'acessorios', price: 59.90, sale: null, stock: 80, brand: 'GripFit', img: 'https://images.unsplash.com/photo-1599058917212-d750089bc07e?w=500&h=500&fit=crop', feat: 0, best: 1, sizes: '["P","M","G","GG"]', colors: '["Preto","Azul","Vermelho"]' },
    { code: 'ACE002', name: 'Garrafa Esportiva Inox 1L', desc: 'Garrafa esportiva de 1 litro em aço inox com isolamento térmico dupla parede. Mantém bebidas geladas por até 24h e quentes por 12h. Tampa com bico flip e alça integrada.', cat: 'acessorios', price: 89.90, sale: 69.90, stock: 60, brand: 'HydroSport', img: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500&h=500&fit=crop', feat: 1, best: 0, sizes: '[]', colors: '["Preto","Prata","Azul","Verde"]' },
    { code: 'ACE003', name: 'Mochila Esportiva 30L Premium', desc: 'Mochila esportiva de 30 litros com compartimento exclusivo para tênis, bolso impermeável para eletrônicos e bolsos laterais para garrafas. Material resistente à água com alças acolchoadas.', cat: 'acessorios', price: 149.90, sale: null, stock: 25, brand: 'SportBag', img: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&h=500&fit=crop', feat: 0, best: 0, sizes: '[]', colors: '["Preto","Azul Marinho","Cinza"]' },
    { code: 'ACE004', name: 'Boné Esportivo Dry Fit', desc: 'Boné esportivo com tecnologia dry fit para absorção de suor. Aba curva e fechamento ajustável. Proteção UV 50+. Ideal para corridas, caminhadas e atividades ao ar livre.', cat: 'acessorios', price: 49.90, sale: null, stock: 70, brand: 'Sport Pro', img: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=500&h=500&fit=crop', feat: 0, best: 0, sizes: '["Único"]', colors: '["Preto","Azul","Vermelho","Cinza"]' },
    // Equipamentos
    { code: 'EQP001', name: 'Halteres Borracha 5kg Par', desc: 'Par de halteres revestidos em borracha com 5kg cada. Superfície antiderrapante e design ergonômico. Revestimento de borracha para proteção do piso. Ideal para treinos em casa.', cat: 'equipamentos', price: 99.90, sale: null, stock: 20, brand: 'HomeGym', img: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=500&h=500&fit=crop', feat: 0, best: 1, sizes: '[]', colors: '["Preto"]' },
    { code: 'EQP002', name: 'Kit Elásticos Resistentes 5 Níveis', desc: 'Kit com 5 faixas elásticas de resistência progressiva (extra leve a extra pesado). Ideal para reabilitação, yoga, pilates e treinos funcionais. Inclui bolsa de transporte e manual de exercícios.', cat: 'equipamentos', price: 49.90, sale: null, stock: 60, brand: 'ElasticPro', img: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=500&h=500&fit=crop', feat: 1, best: 0, sizes: '[]', colors: '["Colorido"]' },
    { code: 'EQP003', name: 'Tapete de Yoga Premium NBR', desc: 'Tapete de yoga premium em NBR de 10mm de espessura para máximo amortecimento. Dimensões 183x61cm. Superfície antiderrapante em ambos os lados. Inclui alça para transporte.', cat: 'equipamentos', price: 89.90, sale: null, stock: 35, brand: 'YogaLife', img: 'https://images.unsplash.com/photo-1601925228429-6d3bbad350e1?w=500&h=500&fit=crop', feat: 1, best: 0, sizes: '[]', colors: '["Roxo","Azul","Verde","Rosa","Preto"]' },
    { code: 'EQP004', name: 'Corda de Pular Speed Pro', desc: 'Corda de pular profissional com rolamentos duplos para velocidade máxima. Cabo de PVC com revestimento antiembaraço. Alças ergonômicas com grip antiderrapante. Ajustável para qualquer altura.', cat: 'equipamentos', price: 39.90, sale: null, stock: 50, brand: 'JumpPro', img: 'https://images.unsplash.com/photo-1601422407692-ec4eeec1d9b3?w=500&h=500&fit=crop', feat: 0, best: 0, sizes: '[]', colors: '["Preto","Azul","Vermelho"]' },
    // Suplementos
    { code: 'SUP001', name: 'Whey Protein Concentrado 1kg', desc: 'Whey protein concentrado de alta qualidade com 23g de proteína por dose. Zero lactose e glúten. Disponível nos sabores Chocolate, Baunilha e Morango. 30 doses por pote.', cat: 'suplementos', price: 149.90, sale: 129.90, stock: 100, brand: 'NutriMax', img: 'https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=500&h=500&fit=crop', feat: 1, best: 1, sizes: '[]', colors: '["Chocolate","Baunilha","Morango"]' },
    { code: 'SUP002', name: 'Creatina Monohidratada 300g', desc: 'Creatina monohidratada de grau farmacêutico com 99,9% de pureza. Aumenta força, potência e performance nos treinos. 60 doses por pote. Sem sabor para misturar com qualquer bebida.', cat: 'suplementos', price: 79.90, sale: null, stock: 80, brand: 'NutriMax', img: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&h=500&fit=crop', feat: 0, best: 1, sizes: '[]', colors: '[]' },
    { code: 'SUP003', name: 'BCAA 2:1:1 200 Cápsulas', desc: 'BCAA 2:1:1 com 200 cápsulas de alta concentração. Auxilia na recuperação muscular e redução do catabolismo. Aminoácidos de alta pureza para máxima absorção.', cat: 'suplementos', price: 59.90, sale: null, stock: 90, brand: 'AminoFit', img: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=500&h=500&fit=crop', feat: 0, best: 0, sizes: '[]', colors: '[]' },
    { code: 'SUP004', name: 'Pré-Treino Explosive 300g', desc: 'Pré-treino de alta performance com cafeína, beta-alanina e arginina. Proporciona energia, foco e aumento do pump muscular. Sabores Frutas Vermelhas e Limão. 30 doses.', cat: 'suplementos', price: 89.90, sale: null, stock: 70, brand: 'ExplosiveFit', img: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500&h=500&fit=crop', feat: 0, best: 0, sizes: '[]', colors: '["Frutas Vermelhas","Limão"]' },
  ];

  const insP = db.prepare(`INSERT INTO products (code, name, description, category_id, price, sale_price, stock, brand, image, featured, best_seller, sizes, colors, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`);
  for (const p of products) {
    const catId = await g(p.cat);
    if (catId) await insP.run(p.code, p.name, p.desc, catId, p.price, p.sale, p.stock, p.brand, p.img, p.feat || 0, p.best || 0, p.sizes || '[]', p.colors || '[]');
  }

  // Sample orders
  const userId = (await db.prepare('SELECT id FROM users WHERE role = ?').get('customer'))?.id;
  if (userId) {
    await db.prepare(`INSERT INTO orders (order_number, user_id, status, items, subtotal, shipping_cost, total, payment_method, payment_status, shipping_address) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
      'SS2024001', userId, 'delivered',
      JSON.stringify([{ product_id: 1, name: 'Camiseta Dry Fit Performance', price: 59.90, quantity: 2, image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=100' }]),
      119.80, 15.00, 134.80, 'pix', 'paid',
      JSON.stringify({ street: 'Rua das Flores', number: '123', city: 'São Paulo', state: 'SP', cep: '01310-100' })
    );
    await db.prepare(`INSERT INTO orders (order_number, user_id, status, items, subtotal, shipping_cost, total, payment_method, payment_status, shipping_address) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).run(
      'SS2024002', userId, 'processing',
      JSON.stringify([{ product_id: 13, name: 'Tênis Running Pro Max', price: 279.90, quantity: 1, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=100' }]),
      279.90, 0, 279.90, 'credit_card', 'paid',
      JSON.stringify({ street: 'Rua das Flores', number: '123', city: 'São Paulo', state: 'SP', cep: '01310-100' })
    );
  }

  console.log('✅ Database seeded!');
  console.log('   Admin: admin@sportstore.com.br / admin123');
  console.log('   Cliente: joao@email.com / 123456');
}

module.exports = { db, initDatabase };
