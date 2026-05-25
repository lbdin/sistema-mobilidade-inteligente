const http = require('http');
const fs = require('fs');
const ejs = require('ejs');
const querystring = require('querystring');
const url = require('url');

const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;

    // 1. Rota Principal
    if (pathname === '/') {
        res.end(ejs.render(fs.readFileSync('./views/index.ejs', 'utf-8'), {}));
    
    // 2. Processamento (POST)
    } else if (pathname === '/calcular-impacto' && req.method === 'POST') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            const data = querystring.parse(body);
            const emissoes = { 'Gasolina': 120, 'Eletrico': 20, 'Bicicleta': 0 };
            const total = data.distancia * emissoes[data.veiculo];
            
            let rota = 'ecoAlerta';
            if (total == 0) rota = 'ecoVerde';
            else if (total <= 50) rota = 'ecoAmarelo';
            
            res.writeHead(302, { 'Location': `/${rota}?nome=${encodeURIComponent(data.nome)}&dist=${data.distancia}&co2=${total}` });
            res.end();
        });
    } 
    // 3. Rotas Dinâmicas
    else if (['/frotas', '/pontos-recarga', '/auditoria'].includes(pathname)) {
        const fileMap = { '/frotas': 'frotas.json', '/pontos-recarga': 'pontos.json', '/auditoria': 'auditoria.json' };
        const data = JSON.parse(fs.readFileSync(`./data/${fileMap[pathname]}`, 'utf-8'));
        const template = pathname.replace('/', '') + '.ejs';
        res.end(ejs.render(fs.readFileSync(`./views/${template}`, 'utf-8'), { dados: data }));
    }
    // 4. Rotas de Resultado
    else if (['/ecoVerde', '/ecoAmarelo', '/ecoAlerta'].includes(pathname)) {
        res.end(ejs.render(fs.readFileSync('./views/resultado.ejs', 'utf-8'), { query: parsedUrl.query }));
    }
    // 5. Rota Quem Sou
    else if (pathname === '/quemsou') {
        res.end(ejs.render(fs.readFileSync('./views/quemsou.ejs', 'utf-8'), {}));
    } 
    // Erro 404
    else {
        res.writeHead(404);
        res.end('Pagina nao encontrada');
    }
});

server.listen(7000, () => console.log('Servidor rodando na porta 7000'));