# Solar Explorer

Observatório interativo em português para explorar o Sol e os oito planetas em 3D. A cena aproxima o visitante dos corpos celestes, enquanto as fichas e a comparação apresentam medidas científicas com fontes oficiais.

![Visão geral do Sistema Solar no build de produção](docs/images/visao-geral.png)

| Exploração no desktop | Comparação no celular emulado |
| --- | --- |
| ![Saturno em 3D e ficha científica](docs/images/ficha-saturno.png) | ![Comparação entre Terra e Júpiter em viewport móvel](docs/images/comparacao-mobile.png) |

## Explore

- Selecione um planeta na cena ou na lista. A câmera aproxima e acompanha sua translação. **Visão geral** restaura o enquadramento sem reiniciar o tempo.
- Arraste para orbitar e use a roda ou a pinça para alterar o zoom. Com foco na cena, use as setas e as teclas **+** e **−**. A lista e os painéis também são acessíveis pelo teclado.
- Pause, retome ou altere a velocidade entre **0,25× e 4×**. A preferência por movimento reduzido inicia a simulação pausada e desativa os voos de câmera.
- Abra **Ficha do planeta** para consultar medidas e curiosidades. Use **Comparar** para analisar dois planetas com discos e barras proporcionais.
- Alterne entre **Automático**, **Baixo**, **Médio** e **Alto**. O modo automático reduz a qualidade quando a taxa de quadros cai de forma sustentada.

## Stack e arquitetura

React, TypeScript strict, Vite, Three.js, React Three Fiber, Drei, GSAP e Tailwind CSS. A aplicação é estática e carrega a cena e o painel educativo em módulos separados.

| Diretório | Responsabilidade |
| --- | --- |
| src/app | Composição, estado compartilhado, preferências e recuperação da cena |
| src/data | Parâmetros visuais, catálogo científico e fontes |
| src/simulation | Relógio, rotação e cálculo das órbitas |
| src/scene | Geometrias, iluminação, texturas, seleção e perfis gráficos |
| src/camera | Controles orbitais, enquadramento e acompanhamento |
| src/ui | Controles, fichas e comparação |
| public | Texturas locais, créditos e avisos de licença |
| tests | Testes do relógio e das funções de simulação |

A simulação resolve a equação de Kepler para avançar no tempo em órbitas elípticas. O Sol ocupa o foco comum. As mesmas coordenadas geram as trajetórias visíveis e posicionam os planetas. A hierarquia de grupos separa translação, inclinação do eixo e rotação da superfície, incluindo a rotação retrógrada. A seleção combina raycasting e tolerância em tela para corpos pequenos. O acompanhamento aplica à câmera e ao alvo o deslocamento do planeta, preservando o controle manual. Uma luz pontual central define o terminador, e shaders leves desenham a atmosfera terrestre e o halo solar.

## Execução local

Use Node.js 24 e npm. O lockfile fixa as versões das dependências.

```sh
npm ci
npm run dev
```

Para validar e testar a mesma saída estática usada na hospedagem:

```sh
npm test
npm run typecheck
npm run build
npm run preview
```

## Desempenho

Medições de 30 segundos em build de produção local, com simulação e navegação ativas. Os números de software e do hardware são resultados de ambientes diferentes.

| Ambiente | Perfil | FPS medianos | Chamadas de desenho | Triângulos/quadro |
| --- | --- | ---: | ---: | ---: |
| RTX 2060, Edge com Direct3D 11, 1920 × 1080 | Médio | 60 | 15 | 22.114 |
| Edge com SwiftShader, 1920 × 1080 | Médio | 10 | 15 | 22.114 |
| Edge com SwiftShader, celular emulado a 390 × 844 | Baixo | 30 | 15 | 8.002 |

Na referência anterior à otimização, a cena fazia 22 chamadas de desenho. No celular emulado por software, a mediana passou de 15 para 30 FPS, com cerca de 0,65 MB transferidos no perfil Baixo com cache frio. O maior bloco JavaScript minificado ficou abaixo de 376 kB. Os três perfis limitam texturas a 512, 1.024 ou 2.048 px e DPR a 1, 1,5 ou 1,75. A medição em celular físico permanece pendente.

## Fontes científicas e licenças

- [NASA Science — planetas](https://science.nasa.gov/solar-system/planets/) para descrições e curiosidades.
- [NASA Planetary Fact Sheet](https://nssdc.gsfc.nasa.gov/planetary/factsheet/) para distâncias orbitais e inclinações.
- [NASA Science — temperaturas médias](https://science.nasa.gov/resource/solar-system-temperatures/) para temperaturas de superfície e referências atmosféricas a pressão equivalente à do nível do mar terrestre.
- [NASA/JPL — parâmetros físicos](https://ssd.jpl.nasa.gov/planets/phys_par.html) para diâmetros equatoriais derivados dos raios, massas, gravidades e períodos siderais.
- [NASA/JPL — posições aproximadas](https://ssd.jpl.nasa.gov/planets/approx_pos.html) para a formulação orbital.

As texturas são da Solar System Scope / INOVE e foram distribuídas sob CC BY 4.0. As versões de 512 e 1.024 px são redimensionamentos dos mapas originais. O [manifesto de créditos](public/creditos-texturas.txt) registra cada arquivo, sua origem e as alterações. [Solar Textures](https://www.solarsystemscope.com/textures/) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

Inter e Space Grotesk são distribuídas sob SIL Open Font License 1.1. Consulte os avisos de [Inter](public/licencas/inter-OFL.txt) e [Space Grotesk](public/licencas/space-grotesk-OFL.txt). GSAP segue sua [licença padrão](https://gsap.com/community/standard-license/). As licenças de terceiros aplicam-se aos respectivos componentes.

## Limitações e roadmap

A cena comprime tamanhos, distâncias e períodos para facilitar a exploração. As órbitas são simplificadas, com fases iniciais ilustrativas, e não representam efemérides em tempo real. O catálogo e a comparação continuam disponíveis sem WebGL. Em versões futuras, os candidatos são validação em celulares físicos, luas e efemérides com um modo de escala real.

## Publicação

Após autorização, crie o repositório vazio **ricardopjunkes/solar-explorer** no GitHub e envie a branch **main**. Importe o repositório na Vercel pelo plano Hobby, para uso pessoal e não comercial. O arquivo [vercel.json](vercel.json) fixa o preset Vite, a instalação com **npm ci**, o build com **npm run build** e a saída **dist**. O projeto dispensa variáveis de ambiente.

Depois do deploy, abra a URL de produção e confira a cena, a comparação, o carregamento das texturas e os créditos. [Vite na Vercel](https://vercel.com/docs/frameworks/frontend/vite) · [Plano Hobby](https://vercel.com/docs/plans/hobby)

Planejamento do projeto em [PRD.md](PRD.md) e [PLANEJAMENTO-TECNICO.md](PLANEJAMENTO-TECNICO.md).
