# Solar Explorer — Planejamento técnico

## Arquitetura

Aplicação estática com React, TypeScript strict e Vite. Three.js e React Three Fiber cuidam da cena. Drei fornece os controles de câmera. GSAP interpola os enquadramentos. Tailwind CSS estiliza a interface DOM, que continua disponível se o Canvas falhar. Catálogo e texturas locais dispensam backend e serviços pagos.

| Módulo previsto | Responsabilidade |
| --- | --- |
| app | Compor interface e cena, guardar seleção, pausa, velocidade e qualidade. |
| data | Catálogo tipado com unidades e fontes, parâmetros visuais separados e manifesto de texturas. |
| simulation | Relógio e funções determinísticas de posição e rotação. |
| scene | Canvas, iluminação, estrelas, geometrias, trajetórias, materiais e anéis. |
| camera | Enquadramento responsivo, acompanhamento, limites de zoom e transições canceláveis. |
| ui | Catálogo, ficha, controles, créditos, carregamento e recuperação de erros. |

O relógio acumula tempo a partir do delta do frame, multiplicado pela velocidade selecionada. Limitar deltas de retomada e suspender a atualização em abas em segundo plano. Comprimir separadamente raios, distâncias e períodos visuais, preservando a ordem das distâncias e as diferenças de ritmo. Usar órbitas elípticas simplificadas em torno do Sol, com a mesma função para desenhar trajetórias e posicionar os corpos. Usar grupos independentes para translação, inclinação axial e rotação da superfície, incluindo rotação retrógrada onde se aplica.

O Sol usa material emissivo e uma luz central para iluminar os planetas, com preenchimento ambiente discreto. O anel usa malha anular texturizada no plano equatorial de Saturno. As estrelas ficam em uma única geometria de pontos estáticos.

Drei controla órbita e zoom. Durante o voo, o controlador de câmera interpola posição e alvo relativos ao planeta em movimento. Ao chegar, desloca câmera e alvo juntos à medida que o planeta se move, preservando a navegação manual. Seleção rápida ou gesto manual cancela a transição anterior. O enquadramento considera o raio dos anéis e o espaço ocupado pelo painel.

## Orçamento inicial e verificação

| Perfil | Largura máxima por textura | DPR máximo | Estrelas | Efeitos |
| --- | --- | --- | --- | --- |
| Baixa | 512 px | 1,0 | 600 | Halo simples |
| Média | 1.024 px | 1,5 | 1.200 | Halo simples |
| Alta | 2.048 px | 1,75 | 2.000 | Bloom seletivo, condicionado à medição |

O modo automático começa em baixa em telas pequenas e média nas demais. Reduz o perfil sob queda sustentada de desempenho durante a simulação, sem oscilar automaticamente para cima. Carregar primeiro mapas leves, pedir mapas maiores apenas no perfil correspondente e evitar requisições duplicadas. Reaproveitar geometrias, materiais e vetores. Atualizar transformações via referências no loop 3D e renderizar sob demanda quando a cena estiver parada, invalidando durante gestos e transições. Na troca de perfil ou desmontagem, liberar recursos GPU sem descartar objetos ainda compartilhados e remover listeners e animações.

Metas a medir na etapa 5, com resolução, navegador e hardware registrados. Visar mediana de 60 FPS em 1080p no perfil médio em uma RTX 2060 ou equivalente e 30 FPS em celular intermediário no perfil baixo, em 30 segundos com órbitas e navegação ativas. O carregamento inicial tem meta de até 3 MB transferidos com cache frio no perfil baixo. Repetir seleção, retorno, troca de perfil e remontagem para verificar que contadores de texturas e geometrias estabilizam. Sem equipamento de referência, registrar o dispositivo substituto e deixar a meta original pendente de validação.

## Roteiro em seis etapas

| Etapa | Entrega e verificação |
| --- | --- |
| **1. PRD, arquitetura e identidade visual** | Dois documentos locais para aprovação. A aprovação libera a etapa 2. |
| **2. Estrutura React e cena 3D** | Configurar a stack, fixar versões compatíveis em lockfile e montar Canvas responsivo com corpos provisórios. Verificar compilação strict e build. |
| **3. Planetas, texturas, iluminação e órbitas** | Adicionar os nove corpos, material de reserva, anéis, distribuição orbital, luz e manifesto de créditos. Conferir correspondência das trajetórias, retenção de escala visual e cobertura das licenças. |
| **4. Interações, câmera e animações** | Integrar gestos, seleção, enquadramento, pausa, velocidade e visão geral. Verificar troca rápida de alvo, gesto durante voo e continuação após pausa. |
| **5. Interface educativa, responsividade e otimização** | Publicar as fichas dentro do app, completar teclado e movimento reduzido, testar layout em retrato e paisagem e medir os três perfis. Simular erro de textura e perda de contexto WebGL. |
| **6. Testes, documentação, GitHub e deploy** | Validar relógio, trajetórias, foco e fluxos em desktop e celular. Documentar configuração, créditos e resultados. Preparar build estático e publicar o frontend na Vercel com o plano gratuito Hobby se o projeto atender aos termos de uso pessoal e não comercial. Configurar o preset Vite, build com npm run build e saída dist. Conferir caminhos de assets e funcionamento na URL publicada. |

[Vercel — plano Hobby](https://vercel.com/docs/plans/hobby)
