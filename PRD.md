# Solar Explorer — PRD

**Etapa 1 · Proposta para aprovação**

## Produto

Um observatório 3D interativo em português para estudantes, educadores e curiosos. A experiência começa com o Sol, os oito planetas e suas órbitas no mesmo quadro. O visitante pode explorar a cena livremente, selecionar um planeta e relacionar o que vê com dados científicos.

## Experiência e critérios de aceite

| Área | Comportamento esperado |
| --- | --- |
| Visão geral | Exibir Sol, Mercúrio, Vênus, Terra, Marte, Júpiter, Saturno, Urano e Netuno. Mostrar rotação, translação, trajetórias orbitais e anéis inclinados de Saturno. |
| Navegação | Arrastar para orbitar e usar a roda para aproximar. No celular, arrastar e usar pinça. Disponibilizar botões de zoom e uma lista de planetas operável por teclado. |
| Seleção | Clicar ou tocar no planeta, ou selecioná-lo na lista, aproxima e enquadra o corpo suavemente. A câmera acompanha sua translação. “Visão geral” encerra o acompanhamento e restaura o enquadramento inicial sem reiniciar o tempo. |
| Simulação | Velocidades de 0,25×, 0,5×, 1×, 2× e 4×. Pausar congela rotação e translação e mantém a navegação disponível. Retomar continua do mesmo ponto. |
| Educação | Cada planeta tem descrição, diâmetro equatorial, distância média ao Sol, períodos siderais de rotação e translação, massa (kg), gravidade equatorial (m/s²), temperatura média (°C), unidades e links das fontes. Exibir na cena o aviso “Tamanhos, distâncias e velocidades foram ajustados para visualização e podem diferir da escala real.” |
| Acessibilidade | Foco visível, controles rotulados e contraste legível. Com movimento reduzido, iniciar pausado, enquadrar sem transição e omitir efeitos animados decorativos. |
| Resiliência | Indicar carregamento. Se uma textura falhar, manter o corpo visível com material de reserva e permitir nova tentativa. Se o 3D estiver indisponível, preservar o catálogo educativo e oferecer uma tentativa de restaurar a cena. |
| Qualidade | Oferecer qualidade automática, baixa, média e alta no próprio app. Manter seleção, leitura e controles em telas estreitas. |

## Identidade visual

A cena ocupa toda a tela. O Sol é o ponto luminoso dominante, com halo discreto, estrelas finas e sombras definindo o lado noturno dos planetas. Órbitas azul-acinzentadas aparecem com baixo contraste para preservar a profundidade. Acentos em âmbar marcam seleção e ações principais.

- **Paleta** — espaço #070A12, painéis #131B2A, texto #F1F4FA, texto secundário #AAB6C8, destaque #FFCB78.
- **Tipografia** — Space Grotesk nos títulos e Inter nos dados, com alternativas de sistema. A interface usa painéis translúcidos com fundo legível sobre áreas brilhantes.
- **Desktop** — marca discreta no topo, painel educativo lateral sob demanda e controles de simulação na base.
- **Celular** — seletor horizontal e painel educativo recolhível na base, preservando área para gestos na cena.

Ficam para versões futuras luas, efemérides em tempo real, missões, contas e persistência remota.

## Fontes e créditos

Usar NASA Science para descrições, diâmetros equatoriais e distâncias médias, e JPL para períodos siderais, massa e gravidade equatorial. Usar NASA Science para temperatura média e indicar, nos gigantes gasosos e gelados, que a referência é a camada atmosférica de pressão equivalente à da Terra ao nível do mar. Formatar em pt-BR e incluir na ficha os links correspondentes aos dados exibidos. [NASA Science — planetas](https://science.nasa.gov/solar-system/planets/) · [NASA Science — tamanhos e distâncias](https://science.nasa.gov/solar-system/planets/planet-sizes-and-locations-in-our-solar-system/) · [JPL — parâmetros planetários](https://ssd.jpl.nasa.gov/planets/phys_par.html) · [NASA Science — temperaturas médias](https://science.nasa.gov/resource/solar-system-temperatures/)

A fonte candidata de texturas para o Sol, os planetas e os anéis é Solar Textures, cuja página declara CC BY 4.0. Na etapa 3, registrar para cada arquivo a URL original, título, autoria/crédito indicado, licença e alterações de resolução ou formato. Reproduzir os créditos na interface e na documentação. Os arquivos específicos serão conferidos antes da inclusão. [Solar System Scope — Solar Textures](https://tik.solarsystemscope.com/textures/) · [Licença CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
