# Redução dos Custos em Farmácias com AWS

## 1. Introdução
A gestão eficiente de estoque e de custos operacionais é um fator crítico para a sustentabilidade financeira de farmácias, especialmente em um cenário de alta competitividade, margens pressionadas e exigências regulatórias para armazenamento e rastreabilidade de medicamentos. Nesse contexto, perdas por vencimento, divergências de inventário e decisões de compra pouco orientadas por dados impactam diretamente o capital de giro e a rentabilidade.

A transformação digital oferece meios práticos para reduzir esses impactos: ao centralizar informações, automatizar registros e disponibilizar indicadores de desempenho, torna-se possível operar com maior previsibilidade, rastreabilidade e agilidade. Este projeto foi concebido para apoiar esse processo por meio de uma aplicação full stack capaz de monitorar estoque, registrar transações e produzir relatórios financeiros que orientem ações de redução de custos.

## 2. Problema de Negócio
Farmácias enfrentam desafios recorrentes que elevam custos, aumentam riscos e reduzem eficiência operacional. Entre os principais problemas, destacam-se:

- **Perdas por vencimento de medicamentos**: itens com validade próxima nem sempre são identificados a tempo, gerando descarte, prejuízo direto e impactos no planejamento de reposição.
- **Estoque parado**: produtos com baixa rotatividade permanecem por longos períodos, imobilizando capital e reduzindo a eficiência do investimento em compra.
- **Falta de controle de margem de lucro**: sem uma visão integrada entre preço de compra, preço de venda e volume comercializado, torna-se difícil monitorar margem e lucro real, comprometendo decisões de precificação e promoções.
- **Compras mal planejadas**: a ausência de indicadores e histórico consolidado dificulta estimativas de demanda, levando a compras excessivas (aumentando perdas e estoque parado) ou insuficientes (gerando ruptura e perda de receita).

## 3. Objetivo do Projeto
O objetivo do projeto é disponibilizar um sistema para apoiar a tomada de decisão e a disciplina operacional na rotina de farmácias. O sistema foi desenvolvido para:

- **Controlar estoque** com cadastro estruturado de medicamentos, incluindo fornecedor, preços e validade.
- **Registrar compras e vendas** de forma rastreável, refletindo as operações no saldo de estoque.
- **Gerar relatórios financeiros** que consolidem custos, receitas, margem e lucro, permitindo análise por período e por item.
- **Identificar oportunidades de redução de custos**, principalmente por meio de alertas de vencimento e visibilidade de indicadores operacionais e financeiros.

## 4. Solução Proposta
A solução consiste em uma aplicação full stack organizada de forma modular, com separação clara entre backend, frontend e scripts de banco de dados. O foco é oferecer operações essenciais com rastreabilidade e indicadores para suporte à gestão.

- **Backend em Node.js com Express**: expõe uma API REST para autenticação de usuários, cadastro de medicamentos, registro de compras e vendas e geração de relatórios. Inclui mecanismos de validação de entrada, tratamento de erros e autenticação baseada em token.
- **Banco de dados PostgreSQL**: armazena dados transacionais (medicamentos, compras e vendas) e permite consultas estruturadas para relatórios de custo, receita, lucro e margem.
- **Frontend em React**: fornece uma interface web com tela de login, dashboard com indicadores e páginas de formulários para cadastro e lançamento de transações. O dashboard apresenta visões consolidadas de estoque, alertas de vencimento e resumos financeiros.
- **Relatórios e alertas operacionais**:
  - **Margem e lucro**: consolidação de custos (compras) e receitas (vendas) em um período, com cálculo de lucro e margem.
  - **Produtos próximos do vencimento**: listagem de itens com validade dentro de uma janela configurável (ex.: próximos 30 dias), auxiliando ações preventivas.

## 5. Arquitetura na AWS (Proposta)
A aplicação foi pensada para ser implantada em uma arquitetura baseada em serviços gerenciados da AWS, favorecendo escalabilidade, disponibilidade e simplicidade operacional. Uma proposta de arquitetura é composta por:

- **Amazon S3 (hospedagem do frontend)**: armazena os artefatos estáticos do frontend (HTML/CSS/JS) gerados no build. O S3 pode servir como origem para distribuição (opcionalmente combinada com CDN), garantindo entrega eficiente e custo otimizado para conteúdo estático.
- **Amazon RDS for PostgreSQL (banco de dados)**: fornece um serviço gerenciado para PostgreSQL, reduzindo esforço com backups, atualizações, monitoramento e alta disponibilidade (opcional via Multi-AZ). Centraliza os dados do sistema com confiabilidade e consistência transacional.
- **AWS Elastic Beanstalk (deploy do backend)**: simplifica o provisionamento e o deploy do backend Node.js, administrando ambiente de execução, variáveis de ambiente, escalonamento e integração com logs. É adequado para aplicações REST que exigem disponibilidade contínua.
- **Amazon CloudWatch (monitoramento)**: consolida métricas e logs de aplicação e infraestrutura (por exemplo, latência, taxa de erros, consumo de CPU/memória e logs do servidor). Permite criação de alarmes e visibilidade operacional para identificar gargalos e incidentes.

Em conjunto, esses serviços suportam um ciclo de entrega mais ágil e uma operação mais estável, com foco na gestão do negócio (farmácia) em vez de manutenção de infraestrutura.

## 6. Benefícios da Solução
A adoção do sistema e sua implantação em uma arquitetura de nuvem traz benefícios diretos e mensuráveis para a operação:

- **Redução de perdas por vencimento**: alertas e visibilidade de validade permitem ações proativas (promoções, giro, planejamento de reposição).
- **Melhor controle de estoque**: registro estruturado e atualização por transações reduzem divergências e aumentam rastreabilidade.
- **Aumento da margem de lucro**: relatórios de custos, receita e margem apoiam decisões de precificação e revisão de mix.
- **Escalabilidade com computação em nuvem**: capacidade de crescer conforme demanda (lojas adicionais, aumento de acessos) sem reestruturações complexas.
- **Alta disponibilidade**: serviços gerenciados (RDS/Elastic Beanstalk/S3) suportam desenho com maior resiliência e continuidade do serviço.

## 7. Tecnologias Utilizadas
- **Backend**: Node.js, Express, JWT (autenticação), validação de entradas (middleware)
- **Banco de dados**: PostgreSQL (modelo relacional), scripts SQL (schema e seed)
- **Frontend**: React, Vite, React Router
- **AWS (proposta de implantação)**: Amazon S3, Amazon RDS for PostgreSQL, AWS Elastic Beanstalk, Amazon CloudWatch

## 8. Conclusão
A gestão orientada por dados é um elemento-chave para a modernização do setor farmacêutico, especialmente quando se busca reduzir perdas, otimizar capital de giro e ampliar previsibilidade operacional. Este projeto demonstra como uma solução full stack, apoiada por práticas de engenharia e indicadores financeiros básicos, pode gerar valor ao consolidar informações de estoque, compras e vendas em uma visão unificada.

Ao considerar a implantação na AWS, a proposta se beneficia de serviços gerenciados que reduzem a complexidade operacional, ampliam a escalabilidade e elevam o nível de disponibilidade do sistema. Dessa forma, a computação em nuvem se apresenta como um habilitador estratégico para farmácias que desejam modernizar processos, melhorar controle financeiro e sustentar crescimento com eficiência e governança.