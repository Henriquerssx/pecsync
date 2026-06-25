<p align="center">
  <a href="https://www.inteli.edu.br/">
    <img src="../assets/documentação/outros/inteli.png" alt="Inteli - Instituto de Tecnologia e Liderança" width="300">
  </a>
</p> 


# WAD - Web Application Document - Módulo 2 - Inteli

## FiveSync

#### Integrantes

- [ Arthur Ventura ](https://www.linkedin.com/in/arthur1110/) 

- [ Giorgia Rigatti Scherer ](https://www.linkedin.com/in/giorgiascherer/) 

- [ João Victor Caldeira ](https://www.linkedin.com/in/jvpenin/?locale=en) 

- [ José Henrique Arruda ](https://www.linkedin.com/in/josehenrique-25568835a/) 

- [ Júlia Bezerra ](https://www.linkedin.com/in/julia-jesus-bezerra-a872b5321/) 

- [ Matheus Martiniuk ](https://www.linkedin.com/in/matheus-martiniuk-879298401/) 

- [ Nathiele Gonçalves ](https://www.linkedin.com/in/nathiele-laisa-de-mello-gon%C3%A7alves-2577a6288/) 

- [ Victor Calderoni ](https://www.linkedin.com/in/victor-l-calderoni-081a05306/) 


## Sumário

[1. Introdução](#c1)

[2. Visão Geral da Aplicação Web](#c2)

[3. Projeto Técnico da Aplicação Web](#c3)

[4. Desenvolvimento da Aplicação Web](#c4)

[5. Testes da Aplicação Web](#c5)

[6. Estudo de Mercado e Plano de Marketing](#c6)

[7. Conclusões e trabalhos futuros](#c7)

[8. Referências](#c8)

[Anexos](#c9)

<br>


# <a name="c1"></a>1. Introdução 

&ensp;A BrPec Agropecuária S.A. atua no setor de pecuária no estado do Mato Grosso do Sul, com suas operações organizadas em retiros que estruturam a execução das atividades de campo. Nesse modelo, a eficiência da gestão depende diretamente da qualidade do fluxo de informações entre as equipes operacionais (como capatazes nos retiros) e o escritório responsável pelo controle central das atividades.

&ensp;No entanto, o modelo atual apresenta limitações relevantes, uma vez que o registro e a comunicação das informações ainda dependem de processos manuais, analógicos e pouco integrados. Atualmente, o controle diário de campo é feito por meio de anotações manuscritas em papéis, conhecidos como "boletas físicas". Essas boletas precisam ser transportadas até o escritório para que ocorra a redigitação dos dados em planilhas do CSV/Excel. Essa estrutura não apenas reduz de forma crítica a agilidade na consolidação dos dados, mas também compromete sua confiabilidade e rastreabilidade, gerando inconsistências frequentes de informações entre os diferentes retiros. Além disso, a rotina no campo enfrenta severas limitações de conectividade à internet, o que isola geograficamente as equipes e atrasa o envio dos relatórios. Como consequência de dados fragmentados, atrasados ou perdidos, a tomada de decisão da gerência torna-se reativa e menos baseada em informações estruturadas.

&ensp;Diante desse contexto, propõe-se o desenvolvimento da PecSync, uma aplicação web voltada à centralização e organização das informações operacionais da BrPec. A solução é concebida a partir das condições reais da operação, considerando a dinâmica de trabalho severa no campo e a necessidade de integração entre os diferentes níveis hierárquicos. Para mitigar o problema de isolamento digital, a aplicação traz como requisito técnico central o funcionamento offline, permitindo que o capataz registre nascimentos, mortes e transferências mesmo sem sinal de internet, realizando a sincronização dos dados de forma automática assim que uma conexão for estabelecida.

&ensp;Nesse sentido, a proposta de valor da PecSync está na reestruturação do fluxo informacional da operação, ao transformar registros dispersos e boletas de papel em dados digitais organizados, acessíveis e rastreáveis desde a sua origem. Dessa forma, ao garantir a continuidade das atividades por meio da operação offline, espera-se não apenas eliminar o retrabalho de redigitação e reduzir as ineficiências operacionais, mas também fortalecer a capacidade de gestão da empresa por meio de uma base informacional mais consistente, alinhada às demandas de digitalização e aumento de eficiência no agronegócio.

# <a name="c2"></a>2. Visão Geral da Aplicação Web 

## 2.1. Escopo do Projeto

&ensp;O escopo do projeto da PecSync é estruturado a partir de uma abordagem multidimensional que integra a estratégia de negócios, o mapeamento de valor focado no usuário e a resiliência técnica da engenharia de software. Para fundamentar o desenvolvimento da aplicação sob uma perspectiva de viabilidade mercadológica e operacional na BrPec Agropecuária S.A., esta seção desdobra-se em cinco pilares analíticos interconectados.

&ensp;Inicialmente, aplica-se o Modelo de 5 Forças de Porter para contextualizar a atratividade e o nível de rivalidade do setor pecuário, evidenciando como a eficiência de custos e a tecnologia são determinantes frente a grandes players. Na sequência, a Análise SWOT diagnostica o ambiente interno e externo da instituição parceira, confrontando a solidez produtiva da BrPec com o gargalo crítico de suas operações analíticas baseadas em boletas físicas.

&ensp;Com base nesses diagnósticos, o detalhamento da Solução PecSync e o Value Proposition Canvas conectam formalmente as dores diárias e o perfil dos colaboradores de campo, como o letramento tecnológico dos capatazes, aos aliviadores de dor e geradores de ganho da plataforma, com destaque para a arquitetura com funcionamento offline. Por fim, a Matriz de Riscos antecipa ameaças críticas e oportunidades do projeto, estabelecendo planos de ação preventivos que orientam desde o design inclusivo da interface até o controle de concorrência e persistência de dados no backend Node.js e banco de dados PostgreSQL. Essa engrenagem analítica assegura que o escopo delimitado não automatize apenas planilhas, mas reestruture estrategicamente o fluxo informacional da operação.

### 2.1.1. Modelo de 5 Forças de Porter 

&ensp;A análise das Cinco Forças de Porter permite compreender o grau de competitividade e atratividade do setor no qual a BrPec está inserida, identificando os principais vetores de pressão sobre a rentabilidade do negócio e o papel estratégico da plataforma tecnológica proprietária na mitigação de riscos competitivos.<sup>[22](#ref22)</sup>

<div align="center">
<p>Figura 1 – 5 Forças de Porter.</p>
<img src="../assets/documentação/negócios/templateForçasDePorter.png">
<p>Fonte: Próprios autores (2026).</p>
</div>

#### 1. Rivalidade entre Concorrentes (Muito Alta) 

&ensp;A rivalidade no setor de criação de gado é caracterizada por uma competição acirrada pela eficiência produtiva por hectare, em um cenário onde a pecuária disputa o uso do solo com a agricultura de grãos de alta rentabilidade. Segundo a Embrapa,<sup>[12](#ref12)</sup> a competitividade atual é definida pela capacidade de intensificação produtiva, o que coloca a BrPec em confronto direto com grandes grupos corporativos que ditam o ritmo tecnológico do setor. Entre os principais competidores e referências de mercado, destacam-se grupos como a Fazenda Roncador, expoente em sistemas de integração e escala e a Agropecuária Jacarezinho, líder em genética e produtividade no ciclo produtivo. Complementarmente, grandes corporações agrícolas como o Grupo SLC Agrícola elevam a régua competitiva de forma indireta ao estabelecerem o padrão de eficiência na gestão de ativos biológicos e na governança do uso da terra, acirrando a concorrência espacial pela alocação do solo no Centro-Oeste. 

&ensp;Adicionalmente, empresas como a GP Pecuária e o Grupo Mutum elevam o nível de rivalidade ao adotar sistemas de confinamento intensivo e protocolos rígidos de manejo que forçam a redução das margens de produtores menos tecnificados. Nesse ambiente de "Pecuária 4.0", a sobrevivência econômica da BrPec depende de sua capacidade de igualar ou superar os índices de desfrute e conversão alimentar desses grandes players, uma vez que a homogeneidade da commodity no mercado global torna o custo operacional o principal diferencial competitivo. 


#### 2. Ameaça de Novos Entrantes (Baixa)

&ensp;As barreiras de entrada no segmento de produção pecuária de larga escala são elevadas e fundamentadas na alta intensidade de capital necessária para a aquisição e manutenção de terras produtivas. Conforme apontado por Batalha,<sup>[5](#ref5)</sup> o agronegócio exige uma escala mínima para viabilidade econômica, o que, somado ao longo ciclo biológico do gado de corte, desestimula a entrada de investidores sem domínio técnico ou fôlego financeiro. 

&ensp;Ademais, as crescentes exigências regulatórias e ambientais impostas pelo Ministério da Agricultura e Pecuária elevam o custo de conformidade, dificultando o ingresso de novos competidores que não possuam sistemas de gestão e rastreabilidade consolidados.<sup>[18](#ref18)</sup> É nesse ponto que a PecSync atua como uma barreira de entrada tecnológica defensiva para a BrPec: a posse de uma infraestrutura proprietária capaz de digitalizar o fluxo informacional na origem e garantir conformidade zootécnica com registros auditáveis consolida o pioneirismo operacional da empresa, distanciando-a de novos competidores entrantes que ainda operam de forma analógica e enfrentam dificuldades para estruturar seus controles de governança e rastreabilidade.

#### 3. Poder de Barganha dos Fornecedores (Médio/Alto)

&ensp;No elo produtivo, a BrPec situa-se como uma tomadora de preços (price taker) em relação aos seus principais fornecedores de insumos. Segundo dados do CEPEA,<sup>[8](#ref8)</sup> os custos de nutrição animal, baseados em milho e soja, são ditados por cotações em bolsas internacionais, retirando do produtor o poder de negociação direta sobre esses valores. Da mesma forma, o mercado de reposição de bezerros apresenta ciclos de preços que podem comprimir as margens da recria e engorda conforme a disponibilidade do rebanho nacional.

&ensp;Confirmado por estudos da Embrapa,<sup>[12](#ref12)</sup> a concentração nos mercados de saúde animal e genética bovina também limita as opções de substituição, conferindo a esses fornecedores uma posição de barganha privilegiada que impacta diretamente o custo de produção da arroba. 

#### 4. Poder de Barganha dos Clientes (Alto)

&ensp;O poder de barganha dos clientes é exercido de forma predominante pelos grandes grupos frigoríficos, que operam em uma estrutura de mercado de natureza oligopsônica. De acordo com o relatório da ABIEC,<sup>[2](#ref2)</sup> a concentração do abate bovino no Brasil em poucas corporações permite que os compradores ditem as escalas e as condições de pagamento, exercendo forte pressão sobre o preço pago ao produtor. Para a BrPec, essa força é a principal ameaça à rentabilidade, uma vez que o boi gordo é um produto perecível após o ponto de abate, limitando o tempo de negociação do pecuarista. 

&ensp;A mitigação desse poder oligopsônico ocorre por meio da entrega de animais padronizados, sadios e rastreados. A PecSync atua diretamente como o motor dessa mitigação ao fornecer relatórios estruturados e históricos fidedignos de eventos zootécnicos por retiro, permitindo que a BrPec comprove o padrão do seu rebanho e acesse canais premium de exportação ou nichos de carnes nobres com maior valor agregado.

#### 5. Ameaça de Produtos Substitutos (Baixa)

&ensp;A ameaça de produtos substitutos manifesta-se através da elasticidade-preço da demanda por proteína animal no mercado interno. Conforme apontado por indicadores do IBGE,<sup>[17](#ref17)</sup> a carne bovina sofre concorrência direta das proteínas de frango e suíno, que possuem ciclos produtivos mais curtos e preços finais mais acessíveis ao consumidor. Além da substituição econômica, o crescimento global das dietas plant-based e a pressão por diretrizes ESG (Environmental, Social, and Governance) impulsionam novas formas de consumo. 

&ensp;Segundo o The Good Food Institute,<sup>[13](#ref13)</sup> embora a substituição total ainda seja incipiente, a tendência de redução no consumo de carne vermelha exige um posicionamento focado em sustentabilidade. A PecSync entra como elemento indispensável de diferenciação frente a esses substitutos ao transformar os registros dispersos de campo em dados digitais transparentes e rastreáveis desde a sua origem. A centralização dos chamados de manutenção e o controle rigoroso de óbitos e transferências gerados pela aplicação funcionam como a comprovação auditável de eficiência zootécnica e responsabilidade produtiva da BrPec, blindando o valor da carne bovina legítima através de uma governança orientada a dados.

### 2.1.2. Análise SWOT da instituição parceira 

&ensp;A análise SWOT foi elaborada considerando o posicionamento da BrPec Agropecuária S.A. no setor do agronegócio, um segmento caracterizado por alta intensidade operacional, forte dependência de condições macroeconômicas externas, crescente pressão por rastreabilidade e conformidade zootécnica, e acelerada incorporação de tecnologias digitais ao campo. A avaliação contempla fatores internos relativos à estrutura produtiva, ao time especializado e à infraestrutura disponível, bem como fatores externos vinculados à volatilidade de mercado, às exigências regulatórias, ao ambiente político e às oportunidades de transformação digital no agronegócio.<sup>[15](#ref15)</sup>

<div align="center">
<p>Figura 2 – Matriz SWOT.</p>
<img src="../assets/documentação/negócios/matrizSwotBrPec.png">
<p>Fonte: Próprios autores (2026).</p>
</div>

#### Forças (Ambiente interno)

&ensp;A BrPec Agropecuária S.A. apresenta como principal diferencial competitivo a **integração entre culturas agrícolas e criação animal**, modelo que otimiza o uso do solo, fortalece o ciclo operacional e potencializa a sustentabilidade. A empresa conta com uma **equipe especializada de aproximadamente 240 colaboradores**, inserida no estado do Mato Grosso do Sul, região reconhecida pelo agronegócio nacional. Por fim, a presença de **conectividade via Starlink** nas sedes dos retiros representa um meio tecnológico relevante, viabilizando a transmissão de dados importantes mesmo em áreas remotas.

#### Fraquezas (Ambiente interno)

&ensp;A principal vulnerabilidade interna da BrPec está na **dependência de processos escritos** para o registro e fluxo de informações operacionais. Esse uso de anotações em papel, as chamadas **"boletas"**, como instrumento de controle de registros zootécnicos, cria um **gargalo crítico de consolidação**, exigindo retrabalho para as planilhas, processo que consome tempo e amplia o risco de perdas de dados. Essa estrutura impede a **visibilidade em tempo real**, dificultando que a gerência acompanhe todos os registros zootécnicos e as solicitações de serviços. A fragmentação pode resultar em um impacto direto sobre a qualidade das decisões estratégicas e operacionais.


#### Oportunidades (Ambiente externo)

&ensp;O contexto atual de expansão da **Pecuária 4.0** abre uma oportunidade estratégica para a BrPec avançar em uma transformação digital.<sup>[1](#ref1)</sup><sup>[37](#ref37)</sup> A implementação da **aplicação web com funcionamento offline** pode eliminar os gargalos analógicos identificados. A rastreabilidade abrangendo nascimentos, óbitos e transferências surge como oportunidade de valorização, além de garantir conformidade com exigências zootécnicas crescentes. A consolidação dos dados em formatos para ferramentas de **Business Intelligence (BI)** potencializa a qualidade das análises gerenciais e as decisões. Adicionalmente, embora a projeção global indique um aumento de **14% na demanda por proteína animal até 2033** <sup>[20](#ref20)</sup>, o impacto tático imediato dessa macro-tendência reflete-se no plano de expansão de curto e médio prazo da BrPec para uma área com capacidade de até **3.500 cabeças de gado**.Essa ampliação física do rebanho gera uma oportunidade direta para a PecSync, que atuará como a infraestrutura tecnológica escalável indispensável para absorver o novo volume de dados gerados, garantindo que o crescimento projetado da fazenda ocorra sem que a retaguarda operacional colapse sob o modelo ineficiente de boletas de papel.

#### Ameaças (Ambiente externo)

&ensp;O contexto externo apresenta como principal desafio a **volatilidade das commodities** agrícolas e pecuárias, que impõe dificuldades na previsibilidade financeira nos ciclos de custo e de receita, especialmente diante das **oscilações de câmbio** que afetam diretamente o custo de ferramentas e maquinários importados, enquanto as **variações de juros** encarecem o crédito rural e o financiamento de safra.<sup>[10](#ref10)</sup> <sup>[11](#ref11)</sup> Outros fatores são os fretes e os custos de insumos como fertilizantes, que podem representar até **30% dos custos totais de produção**.<sup>[3](#ref3)</sup> Esses fatores diminuem margens e dificultam o planejamento. Diante de tais variáveis econômicas externas e incontroláveis, a PecSync atua como uma ferramenta de mitigação direta ao focar no único fator controlável pelo pecuarista: a eficiência cirúrgica de seus custos internos. Ao digitalizar o fluxo de dados na origem e extinguir os riscos de perdas de anotações e atrasos, a aplicação evita prejuízos ocultos decorrentes de mortes de animais não notificadas a tempo, gargalos em chamados de manutenção da fazenda e inconsistências de inventário que poderiam sufocar ainda mais as margens de lucro da BrPec em períodos de crise macroeconômica.

#### Síntese estratégica

&ensp;A análise, como observado na figura 2, evidencia que a BrPec Agropecuária S.A. possui **base produtiva sólida**, **localização estratégica** e **infraestrutura com potencial tecnológico** não utilizado. O principal desafio está na mudança de registros manuais para digitais através da PecSync, sendo esta a ferramenta capaz de blindar as margens da empresa contra ameaças macroeconômicas através da eficiência interna e sustentar tecnologicamente a expansão planejada do rebanho.

### 2.1.3. Solução — PecSync

&ensp;Esta seção apresenta a solução PecSync a partir da relação entre a problemática operacional identificada na BrPec, os dados disponíveis e os mecanismos propostos para geração de valor. A análise estrutura-se na compreensão de como as limitações do modelo atual impactam a operação e de que forma a solução proposta atua na reconfiguração desse fluxo informacional.


#### a) Problema a ser resolvido

&ensp;O fluxo de informações entre campo e escritório na BrPec apresenta baixa integração e depende de registros manuais em papel, conhecidos como boletas, que depois são redigitados em planilhas. Esse modelo gera atraso na consolidação dos dados, aumenta a chance de erro de transcrição e limita a rastreabilidade das informações.

&ensp;Ao dissociar o momento de registro de sua consolidação, o processo reduz a fidelidade dos dados e dificulta o acompanhamento em tempo hábil das atividades operacionais. Como consequência, a gestão passa a operar com base em informações defasadas ou inconsistentes, comprometendo o controle do rebanho e a tomada de decisão.

---

#### b) Dados disponíveis 

&ensp;As fontes de dados incluem boletas de campo, com registros manuscritos de eventos zootécnicos (nascimentos, óbitos, transferências) e chamados de manutenção, preenchidos pelos capatazes, além de planilhas CSV/Excel utilizadas pelo escritório para consolidação das informações. Esses dados, fornecidos pela BrPec e mapeados no TAPI,<sup>[6](#ref6)</sup> apresentam baixa padronização e estruturação.

&ensp;Nessas condições, a consolidação é lenta, a rastreabilidade fica comprometida e o uso dessas informações como base confiável para decisão se torna limitado.

---

#### c) Solução proposta 

&ensp;Propõe-se a PecSync, uma aplicação web voltada à centralização da gestão de tarefas operacionais e do registro de eventos zootécnicos em uma única plataforma. A solução foi concebida a partir das condições reais da operação, especialmente a limitação de conectividade, e por isso prevê funcionamento offline com sincronização posterior.

&ensp;A plataforma permite o registro digital das informações, envio de evidências (imagem e vídeos), consolidação automatizada dos dados e exportação de relatórios estruturados, reduzindo a fragmentação informacional e aproximando o registro da informação de sua utilização gerencial.

---

#### d) Forma de utilização da solução 

&ensp;A aplicação organiza o fluxo operacional em quatro níveis hierárquicos. Gerentes e supervisores planejam, atribuem tarefas e abrem chamados de manutenção. Os capatazes atuam como principal ponto de entrada de dados, registrando ocorrências, movimentações do rebanho e evidências diretamente no campo, além de poderem abrir chamados de manutenção para reportar problemas ou demandas.

&ensp;Os supervisores acompanham as informações recebidas, monitoram as tarefas sob sua responsabilidade, analisam evidências operacionais e realizam a consolidação por meio da exportação de relatórios. O registro na origem reduz retrabalho e distorções, enquanto o funcionamento offline mantém a continuidade operacional mesmo em ambientes com infraestrutura limitada.

---

#### e) Benefícios esperados 

&ensp;A solução elimina a necessidade de redigitação manual e reduz falhas de comunicação entre campo e escritório. Ao estruturar os dados desde a origem, aumenta a confiabilidade e a rastreabilidade das informações.

&ensp;A centralização dos registros amplia a visibilidade sobre o inventário pecuário e sobre o andamento das atividades, permitindo maior controle e suporte a decisões mais ágeis e fundamentadas.

---

#### f) Critério de sucesso e como será avaliado 

&ensp;O desempenho da PecSync será avaliado quantitativamente em três dimensões. Na dimensão operacional, mensura-se a eficiência no campo e a adoção, estabelecendo a meta de preenchimento de um registro zootécnico pelo capataz em até 90 segundos, visando mitigar barreiras de letramento digital, além de alcançar uma taxa de adoção mínima de 90% das rotinas digitais no primeiro mês. Na dimensão informacional, avalia-se a integridade do sistema offline e a velocidade de rede, exigindo 100% de persistência estável dos dados locais e um tempo máximo de sincronização em segundo plano de 5 segundos após o restabelecimento da conexão via Starlink.

&ensp;Na dimensão gerencial, analisa-se o impacto na tomada de decisão através da redução de no mínimo 90% nas inconsistências informacionais e erros de transcrição em relação às antigas boletas de papel. O sucesso nesta esfera será validado pelo tempo de resposta da retaguarda administrativa, que deverá processar e exportar relatórios gerenciais estruturados em formatos CSV/Excel em até 3 segundos, eliminando gargalos operacionais e fornecendo suporte ágil para o planejamento do rebanho.

---

### 2.1.4. Value Proposition Canvas

&ensp;O Value Proposition Canvas é uma ferramenta de modelagem estratégica utilizada para analisar como um produto ou serviço gera valor para um público específico. Seu objetivo é alinhar a proposta de valor da solução às necessidades, dores e expectativas do cliente, assegurando que o produto resolva problemas relevantes e entregue benefícios claros.<sup>[21](#ref21)</sup>

&ensp;O modelo é estruturado em duas partes principais:

&ensp;- Customer Profile (Perfil do Cliente)

&ensp;- Value Proposition (Proposta de Valor)

&ensp;A proposta de valor é considerada eficaz quando há fit, ou seja, quando existe correspondência direta entre o que a solução oferece e o que o cliente realmente precisa.<sup>[21](#ref21)</sup>


<div align="center">
<p>Figura 3 – Canvas proposta de valor.</p>
<img src="../assets/documentação/negócios/canvas_proposta_de_valor.png">
<p>Fonte: Próprios autores (2026).</p>
</div>


#### 2.1.4.1. Customer Profile (Perfil do Cliente) 

&ensp;O Customer Profile descreve o segmento de usuários para o qual a solução é desenvolvida, identificando suas tarefas, dificuldades e expectativas.<sup>[21](#ref21)</sup>

##### 2.1.4.1.1 Jobs to Be Done (Tarefas a serem feitas)

&ensp;O conceito de Jobs to Be Done refere-se às tarefas ou problemas que o usuário precisa resolver em seu contexto cotidiano. Nessa abordagem, os usuários “contratam” produtos ou serviços para executar funções específicas.<sup>[9](#ref9)</sup>

##### Aplicação no projeto

&ensp;- Registrar detalhadamente movimentações do rebanho em campo (lançamento imediato de nascimentos, óbitos, vendas e transferências entre retiros). <sup>[9](#ref9)</sup>

&ensp;- Executar e reportar o andamento de atividades operacionais e manejos de rotina nos retiros da fazenda.

&ensp;- Enviar informações do campo para gerentes e coordenadores para acompanhamento das operações.

##### 2.1.4.1.2 Pains (Dores)

&ensp;Os Pains representam dificuldades, frustrações ou obstáculos enfrentados pelos usuários ao executar suas tarefas, podendo envolver ineficiência, erros ou limitações tecnológicas.<sup>[21](#ref21)</sup>

##### Aplicação no projeto

&ensp;- Dependência de registros manuais em papel (boletas) sujeitos a rasuras, perdas físicas e caligrafias ilegíveis que travam a comunicação.

&ensp;- Retrabalho administrativo massivo causado pela redigitação de dados das boletas para planilhas eletrônicas (CSV/Excel), gerando atrasos crônicos na atualização do inventário.

&ensp;- Limitação de acesso à internet em áreas rurais.


##### 2.1.4.1.3 Gains (Ganhos)

&ensp;Os Gains correspondem aos benefícios ou resultados desejados pelos usuários, como aumento de eficiência, organização ou confiabilidade das informações.<sup>[21](#ref21)</sup>

##### Aplicação no projeto

&ensp;- Registro digital ágil das informações de campo.

&ensp;- Organização estruturada e confiabilidade absoluta do inventário animal, garantindo dados fidedignos para auditorias de rastreabilidade zootécnica.

&ensp;- Fluidez na comunicação interna entre campo e escritório, gerando relatórios limpos que sirvam de base segura para a tomada de decisões gerenciais e compra de insumos.

#### 2.1.4.2 Value Proposition (Proposta de Valor)

&ensp;A Value Proposition descreve como a solução proposta resolve os problemas do cliente e gera benefícios, explicando por que o produto é relevante e valioso.<sup>[21](#ref21)</sup>

##### 2.1.4.2.1 Products & Services (Produtos e serviços)

&ensp;Os Products & Services representam os elementos concretos da solução que permitem ao usuário executar suas tarefas.<sup>[21](#ref21)</sup>

##### Aplicação no projeto

&ensp;- Aplicação web com funcionamento offline para gestão das atividades da fazenda.

&ensp;- Sistema de registro digital de movimentação bovina,permitindo a identificação manual padronizada de cada animal e inserção de evidências em texto, imagem e vídeo.

&ensp;- Ferramenta de exportação de relatórios em CSV/Excel para análise de dados.

##### 2.1.4.2.2 Pain Relievers (Aliviadores de dores)

&ensp;Os Pain Relievers são funcionalidades que reduzem ou eliminam os problemas enfrentados pelos usuários.<sup>[21](#ref21)</sup>

##### Aplicação no projeto

&ensp;- Digitalização dos registros, eliminando o uso de papel.

&ensp;- Mecanismo de sincronização assíncrona tardia, que retém os dados salvos localmente e realiza o envio automático para o servidor central assim que o dispositivo detecta a rede Starlink das sedes.

&ensp;- Validação das informações por supervisores, reduzindo erros operacionais.

##### 2.1.4.2.3 Gain Creators (Criadores de ganhos)

&ensp;Os Gain Creators são elementos que ampliam os benefícios percebidos pelo usuário, agregando valor adicional à solução.<sup>[21](#ref21)</sup>

##### Aplicação no projeto

&ensp;- Centralização das informações operacionais em uma única plataforma.

&ensp;- Atualização mais rápida do inventário pecuário.

&ensp;- Melhor acompanhamento das atividades de campo pelos gestores.


### 2.1.5. Matriz de Riscos do Projeto 

&ensp;A matriz de riscos do projeto apresenta os principais fatores que podem comprometer ou favorecer a implementação da PecSync, considerando tanto aspectos técnicos quanto operacionais do contexto da BrPec. Para tornar a análise mais útil ao desenvolvimento, os riscos foram organizados em ameaças e oportunidades, cada um descrito com probabilidade, impacto, contexto e plano de ação correspondente. Essa estrutura permite antecipar pontos críticos da solução e orientar decisões de arquitetura, usabilidade, infraestrutura e adoção no ambiente real de uso.

<div align="center">
<p>Figura 4 – Matriz de Risco.</p>
<img src="../assets/documentação/negócios/matriz_de_risco.png">
<p>Fonte: Próprios autores (2026).</p>
</div>

#### 2.1.5.1. Ameaças

&ensp;**Risco:** Limite de armazenamento local no navegador (Fila de fotos)  

&ensp;**Probabilidade:** 70% (Alta)  

&ensp;**Impacto:** Muito alto  

&ensp;**Descrição:** O escopo exige o envio de evidências de campo, combinando observações textuais e arquivos como fotos nos registros zootécnicos. Como o capataz fará isso offline, os arquivos de mídia ficarão armazenados no navegador do celular. Se houver muitos registros no dia, o armazenamento do aparelho pode lotar e a aplicação travar antes da sincronização.  

&ensp;**Plano de Ação:** Implementar compressão de imagem ou vídeo antes de salvar localmente. Limitar o tamanho e a quantidade de fotos por registro.  

---

&ensp;**Risco:** Resistência cultural e dificuldade de uso pelos capatazes  

&ensp;**Probabilidade:** 50% (Moderada)  

&ensp;**Impacto:** Muito Alto  

&ensp;**Descrição:** A transição do registro atual, que depende de anotações em papel (boletas), para uma aplicação web pode gerar rejeição. Se a interface tiver letras pequenas, exigir muita digitação ou for confusa, o formulário simplificado não será alimentado corretamente.  

&ensp;**Plano de Ação:** O design deve ser pensado para uso em situações de trabalho no campo, como por exemplo no sol ou com as mãos sujas. Botões gigantes, alto contraste, ícones claros, uso de listas suspensas em vez de campos de texto livre para explicar problemas.

---

&ensp;**Risco:** Perda ou quebra do dispositivo móvel antes da sincronização  

&ensp;**Probabilidade:** 30% (Baixa)  

&ensp;**Impacto:** Alto  

&ensp;**Descrição:** O trabalho no campo envolve cavalos, maquinário, chuva e poeira. Se o capataz quebrar o celular ou o aparelho descarregar totalmente após um dia inteiro de anotações offline, os dados não sincronizados serão perdidos para sempre.  

&ensp;**Plano de Ação:** Treinamento para que a sincronização seja feita durante a rotina do trabalhador. Sugerir à BrPec a compra de capas "anti-impacto".  

---

&ensp;**Risco:** Travamento do banco de dados PostgreSQL por concorrência de acessos

&ensp;**Probabilidade:** 60% (Alta)  

&ensp;**Impacto:**  Alto 

&ensp;**Descrição:** A arquitetura do sistema prevê aplicação servidora em Node.js com Fastify conectada a banco de dados PostgreSQL. Devido à natureza da operação da fazenda, no final do turno (por volta das 18h00), múltiplos dispositivos móveis buscarão restabelecer conexão e realizar a sincronização simultânea de pacotes massivos de dados gerados offline ao longo do dia. Sem o devido controle de concorrência no ecossistema de requisições, esse pico de carga simultânea pode gerar gargalos severos de escrita e travar o servidor de banco de dados central.

&ensp;**Plano de Ação:** Implementar no ecossistema Node.js/Fastify uma arquitetura baseada em filas de mensageria . Ao receber as requisições massivas de sincronização, o servidor armazena os pacotes temporariamente e realiza a persistência e o commit no PostgreSQL de forma cadenciada, mitigando gargalos transacionais, controlando a concorrência e assegurando a alta disponibilidade do banco.

---

#### 2.1.5.2. Oportunidades

&ensp;**Risco:** Adoção rápida devido ao fim do retrabalho (Gerentes)  

&ensp;**Probabilidade:** 90% (Muito Alta)  

&ensp;**Impacto:** Muito Alto  

&ensp;**Descrição:** Hoje, o fluxo depende de processos manuais e demanda tempo para consolidação e redigitação em planilhas eletrônicas. A ferramenta de exportação em CSV/Excel visa facilitar a atualização dos controles centrais sem a necessidade de redigitação manual. Se essa função for perfeita, o projeto ganhará patrocínio imediato da gerência.  

&ensp;**Plano de Ação:** Garantir que a exportação .xlsx gerada pelo backend Node.js/Fastify tenha exatamente as mesmas colunas e o mesmo layout da planilha que a BrPec já usa hoje.

---

&ensp;**Risco:** Escalabilidade da arquitetura para a área agrícola  

&ensp;**Probabilidade:** 50% (Moderada)  

&ensp;**Impacto:** Alto  

&ensp;**Descrição:** A BrPec tem foco nas atividades de agricultura e pecuária. Embora a principal área de negócio para o escopo inicial seja a pecuária, o site WEB serve perfeitamente para tratores e plantações agrícolas, podendo assim ser reutilizado  

&ensp;**Plano de Ação:** Desenvolver o banco de dados PostgreSQL e os componentes de front-end em HTML, CSS, Bootstrap e JavaScript de forma modular e genérica.

---

&ensp;**Risco:** Otimização do tempo e nas tomadas de decisões  

&ensp;**Probabilidade:** 70% (Alta)  

&ensp;**Impacto:** Moderado  

&ensp;**Descrição:** A troca de anotações em papel por registros digitais (fotos) elimina o tempo gasto decifrando caligrafias. Após a sincronização, o acesso a evidências visuais evita deslocamentos físicos desnecessários aos retiros para avaliar o tamanho de um problema. Isso agiliza a tomada de decisão e permite a alocação rápida de recursos para o turno seguinte.  

&ensp;**Plano de Ação:** Desenvolver um painel gerencial que centralize e organize os alertas logo após a sincronização dos aparelhos, e que também dê acesso rápido as fotos, e utilize indicadores visuais de gravidade, facilitando a triagem rápida dos problemas diários e o planejamento do dia seguinte  

---

&ensp;**Risco:** Uso de PWA (Progressive Web App) para funcionalidade nativa  

&ensp;**Probabilidade:** 50% (Moderada)  

&ensp;**Impacto:** Moderado  

&ensp;**Descrição:** Sendo uma aplicação web que precisa rodar offline, o grupo pode transformá-la em um PWA. Isso permite que o capataz "instale" o site no celular.  

&ensp;**Plano de Ação:** Estudar a implementação básica de PWA nas primeiras sprints do projeto para resolver o modo offline com cache e interfaces fluídas.

## 2.2. Personas 

&ensp;Personas são arquétipos fictícios desenvolvidos para representar usuários reais, permitindo a compreensão de suas dores, necessidades, expectativas e motivações. No desenvolvimento web, tais perfis são fundamentais para o entendimento profundo do problema e para a construção de empatia com o público-alvo, os clientes ideais da proposta. 

&ensp;Para o projeto da BrPec, adotou-se o método de 'Protopersonas', que consiste em um “conjunto de informações que mostram, segundo a opinião da equipe, como o usuário de um determinado produto seria”.<sup>[4](#ref4)</sup> Sendo assim, os perfis foram construídos com base na visão técnica da equipe, servindo de alicerce para a elaboração do mapa de empatia.<sup>[16](#ref16)</sup> Conforme Gibbons, essa visualização do mapa de empatia é essencial para articular o conhecimento sobre os usuários no contexto empresarial.<sup>[14](#ref14)</sup>

&ensp;Diante disso, definiram-se quatro nichos principais: Capatazes, Supervisores, Gerentes e Time de Infraestrutura. A escolha desses perfis justifica-se pela arquitetura da solução, que visa resolver a fragmentação no fluxo de dados operacionais. Dessa forma, cada grupo terá acesso a uma interface específica, projetada para atender suas necessidades distintas. Essa estratégia garante a cobertura integral do projeto, desde a operação direta até a gestão estratégica, abrangendo todo o ecossistema da BrPec.

### 2.2.1. José Silva

<div align="center">
  <sup>Figura 5 – Template da persona José Silva.</sup>
  <img src="../assets/documentação/design/joseSilva_persona1.webp" width="100%" alt="Imagem da persona José Silva">
  <br>
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

#### Perfil

&ensp;José Silva, natural do Mato Grosso do Sul e pai de quatro filhos, possui mais de duas décadas de experiência na lida com o gado. Na BrPec desde 2012, atua como capataz de retiro em uma rotina diária de campo. É reconhecido pelo vasto conhecimento prático, combinando uma postura firme no trabalho com um perfil carismático.

&ensp;Em relação à alfabetização, possui letramento funcional, sendo capaz de escrever o próprio nome e reconhecer palavras isoladas e priorizando a prática em vez de documentos, uma realidade que representa 7% da população brasileira, segundo a PNAD Contínua.<sup>[19](#ref19)</sup> Já no letramento digital, está classificado no Nível 2 do framework DigComp 2.1, executando tarefas simples de forma autônoma ou com suporte.<sup>[7](#ref7)</sup>

#### Dores

&ensp;As principais dores enfrentadas por José Silva e pelos capatazes incluem a inconsistência e a perda de dados operacionais decorrentes do uso de boletas de papel. Além disso, ocorrem erros de anotação devido à dificuldade de manusear papel e caneta durante a lida com o gado, e os documentos sofrem com a fragilidade física, rasgando ou sujando facilmente no campo, o que prejudica a entrega dos relatórios à administração. Por fim, existe um grave isolamento e falha de comunicação com a gerência, agravados pela distância geográfica de até 70 km e pela ausência de um sistema digital integrado. 

#### Necessidades

&ensp;As necessidades fundamentais incluem a criação de uma interface simples e visual, baseada em símbolos, para garantir a acessibilidade de usuários letrados e semiletrados. Além disso, é necessária a digitalização para substituir o uso de papel, assegurando o armazenamento seguro de dados mesmo em ambientes hostis e implementando uma sincronização eficiente para locais sem acesso à internet, o que elimina as barreiras da distância geográfica. Por fim, o sistema deve proporcionar maior organização operacional, desonerando os capatazes do controle manual e permitindo o registro ágil das atividades diárias. 

#### Motivações

&ensp;A implementação do sistema trará benefícios diretos ao substituir a burocracia física, tornando o gerenciamento mais ágil e seguro em comparação ao uso de boletas, além de acelerar a comunicação entre o campo e o escritório. A plataforma permitirá um contato claro entre capatazes e supervisores, destacando-se pela funcionalidade de envio de fotos e vídeos para a comprovação em tempo real das atividades, o que valoriza o trabalho do capataz por meio de dados auditáveis. Dessa forma, a construção da protopersona de José Silva garante que a solução responda de forma humanizada aos desafios do campo, como o isolamento geográfico e a fragilidade dos registros físicos. 

#### Mapa de empatia: José Silva

<div align="center">
  <sup>Figura 6 – Mapa de empatia de José Silva.</sup>
  <img src="../assets/documentação/design/joseSilva_mapaEmpatia.webp" width="100%" alt="Mapa de empatia de José Silva">
  <br>
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

&ensp;O mapa de empatia de José Silva evidencia um usuário fortemente orientado à prática, cuja rotina é marcada por urgência operacional, baixa tolerância a burocracias e alta dependência de registros rápidos e confiáveis. O material reforça que a solução precisa priorizar simplicidade, clareza visual e suporte ao uso em campo, sobretudo em contextos de conectividade limitada.

---

### 2.2.2. Maurício Gomes 

<div align="center">
  <sup>Figura 7 – Template da persona Maurício Gomes.</sup>
  <img src="../assets/documentação/design/mauricioGomes_persona2.webp" width="100%" alt="Imagem da persona Maurício Gomes">
  <br>
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

#### Perfil

&ensp;Natural de Campo Grande e graduado em Agronomia pela UFMS, Maurício atua na BrPec desde 2012, residindo em Miranda (MS). Ele exerce um papel estratégico como elo entre a gerência e o campo, sendo responsável por definir o cronograma de atividades e supervisionar a execução das diretrizes zootécnicas pelos capatazes. Com um perfil analítico, ele converte sua formação técnica em gestão prática para garantir a produtividade do rebanho. Segundo o framework DigComp 2.1, encontra-se no Nível 6 (Avançado) de competências digitais, o que lhe confere autonomia para realizar tarefas complexas, avaliar a qualidade dos dados, propor soluções e validar as informações de campo com segurança.<sup>[7](#ref7)</sup> 

#### Dores

&ensp;As principais dores enfrentadas pelo supervisor Maurício decorrem da falta de confiabilidade dos dados gerados no campo, que chegam por meio de boletas de papel com erros de escrita, gerando imprecisões nas informações e na contagem do rebanho. Esse processo causa um atraso na recepção dos dados, o que impede intervenções rápidas e prejudica a tomada de decisão. Além disso, o fluxo gera sobrecarga de trabalho, pois exige que os supervisores transcrevam manualmente as informações para planilhas, dificultando a validação das tarefas e a comprovação de que foram executadas corretamente.

#### Necessidades

&ensp;As necessidades fundamentais de Maurício envolvem o desenvolvimento de uma plataforma web centralizada que reúna as movimentações de todos os capatazes sob sua gestão, permitindo o acompanhamento de responsabilidades e a abertura de tickets. O sistema deve possibilitar a exportação rápida de dados para formatos como CSV/Excel para agilizar análises estratégicas. Além disso, é necessário um ambiente para visualização de fotos e vídeos enviados pelo campo para comprovar a execução das tarefas, garantindo assim a padronização e a confiabilidade dos registros zootécnicos.

#### Motivações

&ensp;Sob a ótica de Maurício, a utilização do sistema web visa promover a eficiência técnica e permitir que ele atue estrategicamente como gestor, sem a necessidade de refazer tarefas burocráticas e manuais. A plataforma trará transparência operacional para supervisores e gerentes, permitindo o acompanhamento da realidade dos retiros à distância. Por fim, a segurança de um inventário sempre atualizado proporcionará indicadores mais precisos e baseados em dados reais para as instâncias superiores da empresa.

#### Mapa de empatia: Maurício Gomes

<div align="center">
  <sup>Figura 8 – Mapa de empatia de Maurício Gomes.</sup>
  <img src="../assets/documentação/design/mauricioGomes_mapaEmpatia.webp" width="100%" alt="Mapa de empatia de Maurício Gomes">
  <br>
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

&ensp;O mapa de empatia de Maurício Gomes retrata um perfil voltado à coordenação e ao controle técnico da operação. A análise do material mostra que suas decisões dependem de dados consistentes, evidências verificáveis e visão consolidada das atividades, o que reforça a importância de recursos de validação, supervisão e exportação de informações no sistema.

---

### 2.2.3. Rafael Lopes

<div align="center">
  <sup>Figura 9 – Template da persona Rafael Lopes.</sup>
  <img src="../assets/documentação/design/rafaelLopes_persona3.png" width="100%" alt="Imagem da persona Rafael Lopes">
  <br>
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

#### Perfil

&ensp;Rafael Lopes, gerente da BrPec de 53 anos e graduado em Administração de Empresas pela FGV, possui uma sólida base acadêmica e estratégica voltada para o crescimento do agronegócio. Ele necessita de ferramentas para criar, editar e delegar tarefas aos capatazes, além de um painel para acompanhar o status das atividades à distância. Segundo o framework DigComp 2.1, ele está no Nível 8 (Altamente Especializado), o que lhe confere domínio para realizar atividades complexas, propor soluções inovadoras e idealizar novos processos com forte viés criativo.<sup>[7](#ref7)</sup>

#### Dores

&ensp;As principais dores enfrentadas pelo gerente Rafael decorrem da distância física entre a sede e as fazendas, o que dificulta o acompanhamento do status das atividades em tempo real. A dependência de processos manuais e registros em papel causa erros de transcrição que comprometem a visão estratégica do negócio. Além disso, o tempo gasto na consolidação manual de informações em planilhas gera atrasos na tomada de decisões e impede intervenções rápidas em problemas críticos, enquanto a ausência de um painel digital padronizado gera ruídos na comunicação e falhas no atendimento das demandas operacionais.

#### Necessidades

&ensp;Quanto às necessidades, o gerente busca uma solução focada em estratégia e calendarização, com um painel para editar, criar e delegar tarefas aos capatazes de forma organizada. Ele demanda o monitoramento em tempo real do status das atividades para garantir a produtividade, além de uma plataforma web onde todas as informações estejam centralizadas. Isso inclui desde as movimentações do rebanho, como transferências internas e externas, até registros de nascimentos e óbitos em um único sistema. Rafael também necessita de meios para identificar a performance, garantindo que dados zootécnicos e operacionais consolidados estejam prontos para análise estratégica.

#### Motivações

&ensp;As motivações para que ele utilize a aplicação web residem em sua responsabilidade pelo fluxo de informações, buscando, através da tecnologia, a integração entre o campo e o escritório para elevar os padrões da BrPec. Sob sua visão gerencial, o uso da plataforma otimizará processos e reduzirá o tempo gasto em atividades burocráticas. Além disso, a visão empresarial será beneficiada pela padronização dos dados e diretrizes operacionais. A segurança de que os dados do gado refletem exatamente a realidade dos retiros permitirá que Rafael realize projeções financeiras e comerciais com precisão.

#### Mapa de empatia: Rafael Lopes


<div align="center">
  <sup>Figura 10 – Mapa de empatia de Rafael Lopes.</sup>
  <img src="../assets/documentação/design/rafaelLopes_mapaEmpatia.png" width="100%" alt="Mapa de empatia de Rafael Lopes">
  <br>
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

&ensp;O mapa de empatia de Rafael Lopes destaca um usuário com foco estratégico, preocupado com previsibilidade, acompanhamento remoto e qualidade da informação para tomada de decisão. O que o material revela é a necessidade de uma plataforma capaz de transformar registros operacionais dispersos em indicadores consolidados, úteis para planejamento, monitoramento e resposta gerencial.

---

### 2.2.4. Antônio Oliveira

<div align="center">
  <sup>Figura 11 – Template da persona Antônio Oliveira.</sup>
  <img src="../assets/documentação/design/antonioOliveira_persona.png" width="100%" alt="Imagem da persona Antônio Oliveira">
  <br>
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

#### Perfil

&ensp;Antônio Oliveira atua no time de infraestrutura da BrPec, com foco em manutenção de cercas e atendimento a demandas operacionais dos retiros. Sua experiência é fortemente prática, construída ao longo de anos de trabalho em fazendas, e sua rotina depende de deslocamento, comunicação rápida e disponibilidade de materiais adequados.

&ensp;Em termos de instrução e uso de tecnologia, Antônio é semiletrado e apresenta letramento digital básico, próximo ao Nível 2 do DigComp 2.1. Isso significa que sua interação com ferramentas digitais precisa ocorrer por meio de comandos simples, simbologia clara e fluxos de uso muito objetivos.<sup>[7](#ref7)</sup>

#### Dores

&ensp;As principais dores enfrentadas por Antônio envolvem a insegurança no uso de ferramentas digitais, agravada pelo cansaço físico após jornadas de trabalho, além de falhas na comunicação de problemas complexos que muitas vezes são mal compreendidos pela gestão quando transmitidos apenas por fala ou texto. Soma-se a isso um sentimento de invisibilidade, devido à falta de um registro ágil ou visual que comprove e valorize o esforço real empregado na manutenção de estruturas distantes.

#### Necessidades

&ensp;Antônio necessita de uma aplicação web com interface extremamente ágil para a confirmação de tarefas, utilizando uma linguagem objetiva e permitindo o registro visual rápido do que foi feito. É essencial que a ferramenta garanta uma conexão direta com a sede para sinalização de problemas em tempo real. 

#### Motivações

&ensp;As suas motivações centram-se na eficiência operacional, no reconhecimento da sua produtividade através da validação do trabalho e na garantia de segurança profissional e estabilidade para a sua família na fazenda.

#### Mapa de empatia: Antônio Oliveira

<div align="center">
  <sup>Figura 12 – Mapa de empatia de Antônio Oliveira.</sup>
  <img src="../assets/documentação/design/antonioOliveira_mapaEmpatia.png" width="100%" alt="Mapa de empatia de Antônio Oliveira">
  <br>
  <sup>Fonte: Próprios autores (2026). </sup>
</div>

&ensp;O mapa de empatia de Antônio Oliveira evidencia um usuário que valoriza objetividade, reconhecimento do trabalho executado e comunicação clara com a sede. A leitura do mapa indica que a solução deve apoiar registros visuais rápidos, pedidos diretos de materiais e fluxos simples de interação, reduzindo ambiguidades e melhorando a visibilidade das demandas de infraestrutura.


## 2.3. User Stories 

&ensp;Esta seção apresenta as User Stories, que traduzem as necessidades identificadas nas personas em funcionalidades do sistema PecSync, considerando o contexto operacional observado na BrPec.

&ensp;Cada história representa uma funcionalidade sob a perspectiva dos diferentes perfis de usuários, como capataz, supervisor, gerente e equipe de infraestrutura, e inclui critérios de aceite no formato Dado/Quando/Então, que orientam a validação das funcionalidades.

&ensp;As User Stories servem como base para a definição dos requisitos do sistema, garantindo alinhamento entre as necessidades dos usuários e a especificação funcional que será detalhada na próxima seção.

<div align="center">
  <sup>Quadro 1 – Primeira User Story </sup>
</div>

Identificação | US01 – Registrar transferência (Alta prioridade)  
--- | ---
Persona | José Silva
User Story | Como capataz responsável pelas movimentações, quero visualizar os tipos de transferência disponíveis e registrar uma transferência para que as movimentações sejam documentadas corretamente no sistema.
Critério de aceite 1 | CR1: Dado que o usuário acessa a opção "Registrar transferência", quando a tela for carregada então o sistema deve exibir todos os tipos de transferência disponíveis.
Critério de aceite 2 | CR2: Dado que existem tipos de transferências cadastrados, quando os tipos forem exibidos então o sistema deve apresentar todos os tipos disponíveis para seleção.
Critério de aceite 3 | CR3: Dado que ocorre uma falha ao buscar os tipos de transferência, quando o usuário acessar a funcionalidade então o sistema deve exibir uma mensagem de erro clara informando que não foi possível carregar os dados.
Critério de aceite 4 | CR4: Dado que o usuário está no formulário de registro, quando preencher o campo quantidade de animais então o sistema deve exigir o preenchimento de um valor numérico válido maior que zero.
Critério de aceite 5 | CR5: Dado que o usuário está no formulário de registro, quando selecionar a categoria dos animais então o sistema deve exigir a seleção de pelo menos uma categoria válida.
Critério de aceite 6 | CR6: Dado que o usuário está no formulário de registro, quando tentar enviar sem preencher os campos obrigatórios (tipo de transferência, quantidade de animais e categoria) então o sistema deve exibir mensagens de validação indicando os campos pendentes.
Critério de aceite 7 | CR7: Dado que o usuário preencheu corretamente todos os campos obrigatórios, quando confirmar o registro então o sistema deve salvar a transferência no sistema.
Critério de aceite 8 | CR8: Dado que a transferência foi registrada com sucesso, quando o processo for concluído então o sistema deve exibir uma mensagem de confirmação ao usuário.
Critério de aceite 9 | CR9: Dado que existem transferências previamente registradas, quando o usuário acessar o histórico de transferências então o sistema deve exibir os registros disponíveis para visualização, edição ou exclusão.
Critério de aceite 10 | CR10: Dado que existe uma transferência registrada no histórico, quando o usuário selecionar a opção de edição então o sistema deve permitir a alteração dos dados da transferência.
Critério de aceite 11 | CR11: Dado que o usuário editou a transferência dentro do período permitido, quando o processo for concluído então o sistema deve exibir uma mensagem de confirmação ao usuário.
Critério de aceite 12 | CR12: Dado que a transferência foi registrada em um mês anterior, quando o usuário tentar editar o registro então o sistema deve impedir a edição e exibir mensagem informando que o prazo foi encerrado.
Critério de aceite 13 | CR13: Dado que existe uma transferência registrada no histórico, quando o usuário selecionar a opção de exclusão então o sistema deve solicitar confirmação antes de excluir o registro.
Critério de aceite 14 | CR14: Dado que a transferência foi registrada em um mês anterior, quando o usuário tentar excluir o registro então o sistema deve impedir a exclusão e exibir mensagem informando que o prazo foi encerrado.
Critério de aceite 15 | CR15: Dado que o usuário confirmou a exclusão dentro do prazo permitido, quando o processo for concluído então o sistema deve remover o registro do sistema e atualizar os dados.

<div align="center">
  <sup>Fonte: Próprios autores (2026). </sup>
</div>
<br>
<div align="center">
  <sup>Quadro 2 – INVEST - Primeira User Story </sup>
</div>

Critério | Descrição - US01
--- | ---
I (Independente) |  Pode ser desenvolvida de forma isolada, pois contempla o gerenciamento completo das transferências (registro, edição e exclusão), dependendo apenas de dados previamente cadastrados como tipos de transferência e categorias de animais.
N (Negociável) | Os detalhes da interface, como forma de seleção dos tipos, categorias, organização do histórico e mensagens exibidas ao usuário, podem ser ajustados sem comprometer o objetivo principal da funcionalidade.
V (Valiosa) | Permite registrar, manter e corrigir movimentações de animais entre retiros, garantindo controle operacional e rastreabilidade das informações no sistema.
E (Estimável) |  Possui escopo bem definido, incluindo listagem de tipos, preenchimento de dados, validação de campos, acesso ao histórico e ações de edição e exclusão de registro.
S (Pequena) | Pode ser implementada em uma única sprint, sendo possível dividi-la em subtarefas como listagem de dados, validação, registro da transferência e manutenção dos registros (edição e exclusão).
T (Testável) |  Pode ser validada por meio dos critérios de aceite, cobrindo cenários de exibição de dados, validação de campos obrigatórios, registro com sucesso, acesso ao histórico, edição, exclusão e tratamento de erros.

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>
<br> 
<div align="center">
  <sup>Quadro 3 – Segunda User Story </sup>
</div>

Identificação | US02 – Registrar morte de animais (Alta prioridade)
--- | ---
Persona | José Silva
Critério de aceite 1 | CR1: Dado que o usuário acessa a opção "Registrar morte", quando a tela for carregada então o sistema deve exibir o formulário de registro de morte.
Critério de aceite 2 | CR2: Dado que existem categorias dos animais cadastradas no sistema, quando o usuário acessar o formulário então o sistema deve permitir a seleção da categoria dos animais que morreram.
Critério de aceite 3 | CR3: Dado que ocorre uma falha ao buscar as categorias de animais cadastradas, quando o usuário acessar a funcionalidade então o sistema deve exibir uma mensagem de erro clara informando que não foi possível carregar os dados.
Critério de aceite 4 | CR4: Dado que o usuário está no formulário de registro, quando preencher o campo quantidade de animais então o sistema deve exigir o preenchimento de um valor numérico válido maior que zero.
Critério de aceite 5 | CR5: Dado que o usuário está no formulário de registro, quando preencher o campo motivo então o sistema deve exigir o registro de uma descrição textual da morte.
Critério de aceite 6 | CR6: Dado que o usuário está no formulário de registro, quando preencher o campo data da morte então o sistema deve exigir o preenchimento da data em que a morte ocorreu.
Critério de aceite 7 | CR7: Dado que o usuário está no formulário, quando anexar uma imagem ou vídeo então o sistema deve exigir o upload de uma imagem ou vídeo como comprovação da morte.
Critério de aceite 8 | CR8: Dado que o usuário está no formulário de registro, quando tentar enviar sem preencher os campos obrigatórios (categoria, quantidade, motivo, data da morte e imagem/vídeo) então o sistema deve exibir mensagens de validação indicando os campos pendentes.
Critério de aceite 9 | CR9: Dado que o usuário preencheu corretamente todos os campos obrigatórios, quando confirmar o registro então o sistema deve registrar a morte dos animais no sistema com base na quantidade informada.
Critério de aceite 10 | CR10: Dado que o registro foi realizado com sucesso, quando o processo for concluído então o sistema deve exibir uma mensagem de confirmação ao usuário.
Critério de aceite 11 | CR11: Dado que existem mortes previamente registradas, quando o usuário acessar o histórico de mortes então o sistema deve exibir os registros disponíveis para edição ou exclusão.
Critério de aceite 12 | CR12: Dado que existe uma morte registrada no histórico, quando o usuário selecionar a opção de edição então o sistema deve permitir a alteração dos dados da morte.
Critério de aceite 13 | CR13: Dado que o usuário editou o registro dentro do período permitido, quando o processo for concluído então o sistema deve exibir uma mensagem de confirmação ao usuário.
Critério de aceite 14 | CR14: Dado que a morte foi registrada em um mês anterior, quando o usuário tentar editar o registro então o sistema deve impedir a edição e exibir mensagem informando que o prazo foi encerrado.
Critério de aceite 15 | CR15: Dado que existe uma morte registrada no histórico, quando o usuário selecionar a opção de exclusão então o sistema deve solicitar confirmação antes de excluir o registro.
Critério de aceite 16 | CR16: Dado que a morte foi registrada em um mês anterior, quando o usuário tentar excluir o registro então o sistema deve impedir a exclusão e exibir mensagem informando que o prazo foi encerrado.
Critério de aceite 17 | CR17: Dado que o usuário confirmou a exclusão dentro do prazo permitido, quando o processo for concluído então o sistema deve remover o registro do sistema e atualizar os dados.

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>
<br>
<div align="center">
  <sup>Quadro 4 – INVEST - Segunda User Story </sup>
</div>

Critério | Descrição - US02
--- | ---
I (Independente) | Pode ser desenvolvida de forma isolada, pois contempla o registro e gerenciamento completo de mortes (registro, edição e exclusão), dependendo apenas de dados previamente cadastrados como categorias de animais.
N (Negociável) | Os campos do formulário, como descrição do motivo, formato do anexo e organização do histórico, podem ser ajustados conforme as necessidades do usuário sem comprometer o objetivo da funcionalidade.
V (Valiosa) | Permite registrar, acompanhar e corrigir perdas do rebanho, garantindo controle operacional, rastreabilidade e confiabilidade das informações.
E (Estimável) | Possui escopo bem definido, incluindo seleção de categoria, preenchimento de quantidade, motivo, data, upload de imagem/vídeo, validação de dados e manutenção dos registros (edição e exclusão).
S (Pequena) | Pode ser implementada em uma única sprint, podendo ser dividida em subtarefas como validação de dados, upload de imagem/vídeo, registro e gerenciamento dos registros.
T (Testável) | Pode ser validada por meio dos critérios de aceite, cobrindo cenários de preenchimento obrigatório, erro no carregamento de dados, registro com sucesso, acesso ao histórico, edição, exclusão e tratamento de erros.

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>
<br>
<div align="center">
  <sup>Quadro 5 – Terceira User Story </sup>
</div>

Identificação | US03 – Registrar nascimento (Alta prioridade)
--- | ---
Persona | José Silva
User Story | Como capataz responsável pelas movimentações, quero registrar o nascimento de animais no sistema para manter o controle atualizado do rebanho e garantir a consistência das informações.
Critério de aceite 1 | CR1: Dado que o usuário acessa a opção "Registrar nascimento", quando a tela for carregada então o sistema deve exibir o formulário de registro de nascimento.
Critério de aceite 2 | CR2: Dado que o usuário está no formulário de registro, quando preencher o campo data de nascimento então o sistema deve exigir o preenchimento da data em que o nascimento ocorreu.
Critério de aceite 3 | CR3: Dado que o usuário está no formulário de registro, quando preencher o campo quantidade de nascimentos então o sistema deve exigir o preenchimento de um valor numérico válido maior que zero.
Critério de aceite 4 | CR4: Dado que o usuário está no formulário de registro, quando preencher o campo categoria então o sistema deve exigir o preenchimento do sexo do animal, sendo bezerro ou bezerra. 
Critério de aceite 5 | CR5: Dado que o usuário está no formulário de registro, quando tentar enviar sem preencher os campos obrigatórios (data de nascimento, quantidade e categoria) então o sistema deve exibir mensagens de validação indicando os campos pendentes.
Critério de aceite 6 | CR6: Dado que o usuário preencheu corretamente todos os campos obrigatórios, quando confirmar o registro então o sistema deve registrar o nascimento dos animais no sistema com base na quantidade informada.
Critério de aceite 7 | CR7: Dado que o registro foi realizado com sucesso, quando o processo for concluído então o sistema deve exibir uma mensagem de confirmação ao usuário.
Critério de aceite 8 | CR8: Dado que existem nascimentos previamente registrados, quando o usuário acessar o histórico de nascimentos então o sistema deve exibir os registros disponíveis para visualização, edição ou exclusão.
Critério de aceite 9 | CR9: Dado que existe um nascimento registrado no histórico, quando o usuário selecionar a opção de edição então o sistema deve permitir a alteração dos dados de nascimento.
Critério de aceite 10 | CR10: Dado que o usuário editou o registro dentro do período permitido, quando o processo for concluído então o sistema deve exibir uma mensagem de confirmação ao usuário.
Critério de aceite 11 | CR11: Dado que o nascimento foi registrado em um mês anterior, quando o usuário tentar editar o registro então o sistema deve impedir a edição e exibir mensagem informando que o prazo foi encerrado.
Critério de aceite 12 | CR12: Dado que existe um nascimento registrado no histórico, quando o usuário selecionar a opção de exclusão então o sistema deve solicitar confirmação antes de excluir o registro.
Critério de aceite 13 | CR13: Dado que o nascimento foi registrado em um mês anterior, quando o usuário tentar excluir o registro então o sistema deve impedir a exclusão e exibir mensagem informando que o prazo foi encerrado.
Critério de aceite 14 | CR14: Dado que o usuário confirmou a exclusão dentro do prazo permitido, quando o processo for concluído então o sistema deve remover o registro do sistema e atualizar os dados.

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>
<br>
<div align="center">
  <sup>Quadro 6 – INVEST - Terceira User Story </sup>
</div>

Critério | Descrição - US03
--- | ---
I (Independente) | Pode ser desenvolvida de forma isolada, pois contempla o registro e gerenciamento completo dos nascimentos (registro, edição e exclusão), sem depender de outras funcionalidades além do cadastro básico do sistema.
N (Negociável) | A forma de inserção dos dados, como preenchimento da data, quantidade e organização do histórico, pode ser ajustada conforme as necessidades do usuário sem comprometer o objetivo da funcionalidade.
V (Valiosa) | Permite registrar, atualizar e manter o controle do crescimento do rebanho, garantindo consistência, rastreabilidade e confiabilidade das informações no sistema.
E (Estimável) | Possui escopo bem definido, incluindo preenchimento de data e quantidade, validação de dados, registro das informações e manutenção dos registros (edição e exclusão).
S (Pequena) | Pode ser implementada em uma única sprint, podendo ser dividida em subtarefas como validação de dados, registro e gerenciamento dos registros.
T (Testável) | Pode ser validada por meio dos critérios de aceite, cobrindo cenários de preenchimento obrigatório, registro com sucesso, acesso ao histórico, edição, exclusão e tratamento de erros.

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>
<br>
<div align="center">
  <sup>Quadro 7 – Quarta User Story </sup>
</div>

Identificação | US04 – Designar tarefas (Alta prioridade)
--- | ---
Persona | Maurício Gomes
User Story | Como supervisor, quero criar e designar tarefas para garantir que as atividades sejam organizadas e executadas corretamente.
Critério de aceite 1 | CR1: Dado que o usuário acessa a opção "Designar tarefas", quando a tela for carregada então o sistema deve exibir o formulário de criação de tarefas.
Critério de aceite 2 | CR2: Dado que existem retiros cadastrados no sistema, quando o usuário acessar o formulário então o sistema deve permitir a seleção de um retiro para atribuição da tarefa.
Critério de aceite 3 | CR3: Dado que o usuário selecionou um retiro, quando o sistema processar a seleção então o sistema deve associar automaticamente o capataz responsável pelo retiro à tarefa.
Critério de aceite 4 | CR4: Dado que o usuário está no formulário, quando preencher os dados da tarefa então o sistema deve permitir o registro das seguintes informações obrigatórias: título, descrição, data e prioridade.
Critério de aceite 5 | CR5: Dado que o usuário está no formulário, quando selecionar a recorrência então o sistema deve permitir definir se a tarefa é diária, semanal ou mensal.
Critério de aceite 6 | CR6: Dado que o usuário está no formulário de registro, quando tentar enviar sem preencher os campos obrigatórios (título, descrição, data, prioridade, recorrência, status da tarefa e retiro) então o sistema deve exibir mensagens de validação indicando os campos pendentes.
Critério de aceite 7 | CR7: Dado que o usuário preencheu corretamente todos os campos obrigatórios, quando confirmar o registro então o sistema deve salvar a tarefa associando-a ao retiro e ao capataz responsável.
Critério de aceite 8 | CR8: Dado que a tarefa foi registrada com sucesso, quando o processo for concluído então o sistema deve exibir uma mensagem de confirmação ao usuário.

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>
<br>
<div align="center">
  <sup>Quadro 8 – INVEST - Quarta User Story </sup>
</div>

Critério | Descrição - US04
--- | ---
I (Independente) | Pode ser desenvolvida de forma isolada, pois trata da criação e atribuição de tarefas sem depender diretamente das funcionalidades de registro de movimentações.
N (Negociável) | Os campos da tarefa, como descrição, prazo, prioridade, recorrência e status da tarefa podem ser ajustados conforme necessidade do sistema.
V (Valiosa) | Permite organizar e distribuir atividades operacionais entre os retiros, garantindo melhor controle e execução das tarefas.
E (Estimável) | Possui escopo claro, incluindo seleção do retiro, associação automática do capataz, definição da tarefa, prioridade e registro no sistema.
S (Pequena) | Pode ser implementada em uma única sprint, podendo ser dividida em subtarefas como criação, validação e associação automática.
T (Testável) | Pode ser validada por meio dos critérios de aceite, incluindo validação de campos obrigatórios, associação correta do capataz e confirmação do registro.

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>
<br>
<div align="center">
  <sup>Quadro 9 – Quinta User Story </sup>
</div>

Identificação | US05 – Gerar relatório (Média)
--- | ---
Persona | Maurício Gomes
User Story | Como supervisor, quero gerar relatórios das movimentações registradas para analisar os dados e acompanhar o desempenho do sistema.
Critério de aceite 1 |CR1: Dado que o usuário acessa a opção "Gerar relatório", quando a tela for carregada então o sistema deve exibir as opções de geração de relatório.
Critério de aceite 2 | CR2: Dado que o usuário está na tela de relatório, quando selecionar o tipo de movimentação (transferência, morte ou nascimento) então o sistema deve considerar os filtros aplicados na geração do relatório.
Critério de aceite 3 |CR3: Dado que o usuário selecionou os critérios desejados, quando solicitar a geração então o sistema deve gerar um relatório com os dados das movimentações.
Critério de aceite 4 | CR4: Dado que o relatório foi gerado, quando o usuário solicitar exportação então o sistema deve permitir exportar os dados em formato de planilha (CSV/Excel).
Critério de aceite 5 | CR5: Dado que ocorre uma falha ao gerar o relatório, quando o usuário realizar a ação então o sistema deve exibir uma mensagem de erro clara.
Critério de aceite 6 | CR6: Dado que o relatório foi gerado com sucesso, quando o processo for concluído então o sistema deve exibir uma mensagem de confirmação.

<div align="center">
   <sup>Fonte: Próprios autores (2026).</sup>
</div>
<br>
<div align="center">
  <sup>Quadro 10 – INVEST - Quinta User Story </sup>
</div>

Critério | Descrição - US05
--- | ---
I (Independente) | Pode ser desenvolvida de forma isolada, pois trata da geração de relatórios sem depender diretamente de outras funcionalidades.
N (Negociável) |  Os formatos de relatório, filtros e forma de exportação podem ser ajustados conforme as necessidades do usuário.
V (Valiosa) | Permite analisar as movimentações registradas, auxiliando na tomada de decisão e no controle do sistema.
E (Estimável) | Possui escopo claro, incluindo seleção de filtros, geração do relatório e exportação em formato de planilha.
S (Pequena) | Pode ser implementada em uma única sprint, podendo ser dividida em subtarefas como geração e exportação dos dados.
T (Testável) | Possui critérios de aceite que permitem validar a geração do relatório, aplicação de filtros, exportação e tratamento de erros.

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>
<br>
<div align="center">
  <sup>Quadro 11 – Sexta User Story </sup>
</div>

Identificação | US06 – Dashboard gerente (Média)
--- | ---
Persona | Rafael Lopes
User Story | Como gerente, quero visualizar um painel geral das movimentações do sistema para acompanhar o desempenho do rebanho e das operações.
Critério de aceite 1 | CR1: Dado que o gerente está autenticado, quando acessar o painel então o sistema deve exibir o dashboard com os dados gerais.
Critério de aceite 2 | CR2: Dado que existem movimentações registradas, quando o painel for carregado então o sistema deve exibir dados de transferências, mortes e nascimentos.
Critério de aceite 3 | CR3: Dado que o painel foi carregado, quando os dados forem exibidos então o sistema deve apresentar totais consolidados por tipo de movimentação.
Critério de aceite 4 | CR4: Dado que novos registros foram realizados, quando o painel for atualizado então o sistema deve refletir os dados mais recentes.
Critério de aceite 5 | CR5: Dado que não existem movimentações registradas, quando o gerente acessar o painel então o sistema deve informar que não há dados disponíveis.
Critério de aceite 6 | CR6: Dado que ocorre uma falha ao carregar os dados, quando o gerente acessar o painel então o sistema deve exibir uma mensagem de erro clara.

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>
<br>
<div align="center">
  <sup>Quadro 12 – Sétima User Story </sup>
</div>

Identificação | US07 – Filtros (Média)
--- | ---
Persona | Rafael Lopes
User Story | Como gerente, quero filtrar dados por retiro, tipo de movimentação, categoria e período para analisar informações específicas e apoiar decisões.
Critério de aceite 1 | CR1: Dado que o gerente acessa a tela de dados, quando a tela for carregada então o sistema deve exibir os filtros disponíveis.
Critério de aceite 2 | CR2: Dado que o gerente seleciona filtros (retiro, tipo de movimentação, categoria e período), quando aplicar os filtros então o sistema deve exibir apenas os dados correspondentes.
Critério de aceite 3 | CR3: Dado que o gerente define data inicial e final, quando aplicar o filtro então o sistema deve exibir registros dentro do intervalo informado.
Critério de aceite 4 | CR4: Dado que os filtros foram alterados, quando aplicar novos critérios então o sistema deve atualizar os dados exibidos.
Critério de aceite 5 | CR5: Dado que não existem dados para o filtro aplicado, quando a busca for realizada então o sistema deve informar que não há registros disponíveis.
Critério de aceite 6 | CR6: Dado que o gerente informa uma data inválida (inicial maior que final), quando aplicar o filtro então o sistema deve exibir mensagem de validação.
Critério de aceite 7 | CR7: Dado que ocorre falha na busca, quando o gerente aplicar filtros então o sistema deve exibir mensagem de erro clara.

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>
<br>
<div align="center">
  <sup>Quadro 13 – Oitava User Story </sup>
</div>

Identificação | US08 – Exportação (Média)
--- | ---
Persona | Rafael Lopes
User Story | Como gerente, quero exportar os dados do sistema em formato de planilha para realizar análises externas.
Critério de aceite 1 | CR1: Dado que o gerente está na tela de dados, quando selecionar a opção de exportação então o sistema deve disponibilizar a funcionalidade.
Critério de aceite 2 | CR2: Dado que existem dados disponíveis, quando solicitar a exportação então o sistema deve gerar um arquivo em formato .xlsx .
Critério de aceite 3 | CR3: Dado que o arquivo foi gerado, quando o gerente abrir o arquivo então ele deve conter os dados exibidos no sistema.
Critério de aceite 4 | CR4: Dado que não existem dados para exportação, quando o gerente solicitar a ação então o sistema deve informar que não há dados disponíveis.
Critério de aceite 5 | CR5: Dado que ocorre falha na exportação, quando o gerente realizar a ação então o sistema deve exibir mensagem de erro.
Critério de aceite 6 | CR6: Dado que a exportação foi concluída, quando o processo terminar então o sistema deve informar sucesso ao usuário.

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>
<br>
<div align="center">
  <sup>Quadro 14 – Nona User Story </sup>
</div> 

Identificação | US09 – Chamados (Baixa)
--- | ---
Persona | Antônio Oliveira
User Story | Como membro da equipe de infraestrutura, quero visualizar os chamados abertos para gerenciar as demandas.
Critério de aceite 1 | CR1: Dado que o usuário está autenticado, quando acessar a funcionalidade então o sistema deve exibir a lista de chamados.
Critério de aceite 2 | CR2: Dado que existem chamados abertos, quando a lista for carregada então o sistema deve apresentar todos os chamados.
Critério de aceite 3 | CR3: Dado que não existem chamados, quando acessar a funcionalidade então o sistema deve informar que não há registros disponíveis.
Critério de aceite 4 | CR4: Dado que o usuário seleciona um chamado, quando acessar o detalhe então o sistema deve exibir título, descrição, retiro, prioridade, status do chamado, solicitante e data.
Critério de aceite 5 | CR5: Dado que existem múltiplos chamados, quando a lista for exibida então o sistema deve ordenar por prioridade (alta primeiro).
Critério de aceite 6 | CR6: Dado que ocorre falha ao carregar os chamados, quando acessar a funcionalidade então o sistema deve exibir mensagem de erro.

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>
<br>
<div align="center">
  <sup>Quadro 15 – Décima User Story </sup>
</div>

Identificação | US10 – Status (Baixa)
--- | ---
Persona | Antônio Oliveira
User Story | Como membro da equipe de infraestrutura, quero alterar o status dos chamados para acompanhar o andamento.
Critério de aceite 1 | CR1: Dado que existem chamados disponíveis, quando o usuário selecionar um chamado então o sistema deve permitir alteração de status.
Critério de aceite 2 | CR2: Dado que o usuário está no chamado, quando alterar o status então o sistema deve permitir definir como "Em andamento" ou "Fechado".
Critério de aceite 3 | CR3: Dado que o status foi alterado, quando confirmar a ação então o sistema deve salvar a alteração.
Critério de aceite 4 | CR4: Dado que o usuário tenta definir um status inválido, quando confirmar então o sistema deve impedir a ação e exibir mensagem.
Critério de aceite 5 | CR5: Dado que ocorre falha, quando alterar o status então o sistema deve exibir mensagem de erro.
Critério de aceite 6 | CR6: Dado que o status foi atualizado, quando o processo for concluído então o sistema deve exibir confirmação.

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>
<br>
<div align="center">
  <sup>Quadro 16 – Décima Primeira User Story </sup>
</div>

Identificação | US11 – Prioridade chamados (Baixa)
--- | ---
Persona | Antônio Oliveira
User Story | Como membro da equipe de infraestrutura, quero definir a prioridade dos chamados para atender primeiro os mais críticos.
Critério de aceite 1 | CR1: Dado que o usuário está visualizando um chamado, quando definir a prioridade então o sistema deve permitir selecionar baixa, média ou alta.
Critério de aceite 2 | CR2: Dado que a prioridade foi definida, quando confirmar então o sistema deve salvar a informação.
Critério de aceite 3 | CR3: Dado que a prioridade foi alterada, quando retornar à lista então o sistema deve atualizar a ordenação dos chamados.
Critério de aceite 4 | CR4: Dado que não existem chamados, quando acessar a funcionalidade então o sistema deve informar que não há registros disponíveis.
Critério de aceite 5 | CR5: Dado que ocorre falha, quando definir prioridade então o sistema deve exibir mensagem de erro.
Critério de aceite 6 | CR6: Dado que a prioridade foi atualizada, quando o processo for concluído então o sistema deve exibir confirmação.

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>
<br>
<div align="center">
  <sup>Quadro 17 – Décima Segunda User Story </sup>
</div>

Identificação | US12 – Registrar evolução do rebanho (Média prioridade)
--- | ---
Persona | José Silva
User Story | Como capataz, quero registrar mudanças de estado identificadas no rebanho durante o dia para manter o histórico evolutivo do rebanho atualizado e permitir o acompanhamento das transformações pelo supervisor.
Critério de aceite 1 | CR1: Dado que o usuário acessa a opção "Evolução" na tela de Manejo, quando a tela for carregada então o sistema deve exibir o formulário de registro de evolução com os campos Local, O que era, O que é agora e Quantidade.
Critério de aceite 2 | CR2: Dado que o usuário está no formulário de registro, quando preencher o campo Local então o sistema deve exigir o preenchimento do local onde a mudança foi identificada.
Critério de aceite 3 | CR3: Dado que o usuário está no formulário de registro, quando preencher o campo "O que era" então o sistema deve exigir uma descrição textual do estado anterior do rebanho.
Critério de aceite 4 | CR4: Dado que o usuário está no formulário de registro, quando preencher o campo "O que é agora" então o sistema deve exigir uma descrição textual do estado atual identificado.
Critério de aceite 5 | CR5: Dado que o usuário está no formulário de registro, quando preencher o campo Quantidade então o sistema deve exigir o preenchimento de um valor numérico válido maior que zero.
Critério de aceite 6 | CR6: Dado que o usuário está no formulário de registro, quando tentar enviar sem preencher os campos obrigatórios (Local, O que era, O que é agora e Quantidade) então o sistema deve exibir mensagens de validação indicando os campos pendentes.
Critério de aceite 7 | CR7: Dado que o usuário preencheu corretamente todos os campos obrigatórios, quando confirmar o registro clicando em REGISTRAR então o sistema deve salvar o registro de evolução associado ao retiro e à data corrente.
Critério de aceite 8 | CR8: Dado que o registro foi realizado com sucesso, quando o processo for concluído então o sistema deve exibir uma mensagem de confirmação ao usuário.
Critério de aceite 9 | CR9: Dado que existem registros de evolução previamente realizados no período de competência corrente, quando o usuário acessar o histórico de registros na tela de Manejo então o sistema deve exibir os registros disponíveis para edição.
Critério de aceite 10 | CR10: Dado que existe um registro de evolução no histórico, quando o usuário selecionar a opção de edição então o sistema deve permitir a alteração dos dados do registro.
Critério de aceite 11 | CR11: Dado que o usuário editou o registro dentro do período de competência aberto, quando o processo for concluído então o sistema deve exibir uma mensagem de confirmação ao usuário.
Critério de aceite 12 | CR12: Dado que o registro de evolução foi realizado em um mês anterior, quando o usuário tentar editar o registro então o sistema deve impedir a edição e exibir mensagem informando que o prazo foi encerrado.

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>
<br>
<div align="center">
  <sup>Quadro 18 – Décima Terceira User Story </sup>
</div>

Identificação | US13 – Visualizar e resolver tarefas (Alta prioridade)
--- | ---
Persona | José Silva
User Story | Como capataz, quero visualizar as tarefas atribuídas ao meu retiro e registrar evidências da execução para que o supervisor possa acompanhar e confirmar a conclusão das atividades.
Critério de aceite 1 | CR1: Dado que o capataz está autenticado, quando acessar o Dashboard então o sistema deve exibir a lista de tarefas do dia com nome da atividade e indicador visual de prioridade (BAIXA, MÉDIA, ALTA).
Critério de aceite 2 | CR2: Dado que o capataz acessa a tela de Tarefas pela navegação inferior, quando a tela for carregada então o sistema deve exibir todas as tarefas abertas e fechadas atribuídas ao seu retiro, organizadas por indicador visual de prioridade.
Critério de aceite 3 | CR3: Dado que o capataz seleciona uma tarefa da lista, quando a tela de detalhes for carregada então o sistema deve exibir em modo de leitura o nome da tarefa, quem solicitou e a descrição do que precisa ser feito.
Critério de aceite 4 | CR4: Dado que o capataz está na tela de detalhes da tarefa, quando clicar no botão RESOLVER TAREFA então o sistema deve direcioná-lo para a tela de registro de evidências.
Critério de aceite 5 | CR5: Dado que o capataz está na tela de evidências, quando preencher a descrição da atividade realizada e anexar uma foto como comprovação então o sistema deve habilitar o botão REGISTRAR.
Critério de aceite 6 | CR6: Dado que o capataz preencheu a descrição e anexou a foto, quando clicar em REGISTRAR então o sistema deve marcar a tarefa como concluída e exibir uma mensagem de confirmação.
Critério de aceite 7 | CR7: Dado que o capataz está na tela de evidências, quando tentar confirmar sem preencher a descrição ou sem anexar a foto então o sistema deve exibir mensagens de validação indicando os campos pendentes.
Critério de aceite 8 | CR8: Dado que uma tarefa foi marcada como concluída, quando o capataz retornar à listagem de tarefas então a tarefa deve aparecer na seção de tarefas fechadas com o indicador visual correspondente.

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>
<br>
<div align="center">
  <sup>Quadro 19 – Décima Quarta User Story </sup>
</div>

Identificação | US14 – Dashboard operacional do Supervisor (Média prioridade)
--- | ---
Persona | Maurício Gomes
User Story | Como supervisor, quero visualizar um painel consolidado com os principais indicadores operacionais de todos os retiros para acompanhar o estado geral da operação e navegar rapidamente para as funcionalidades do sistema.
Critério de aceite 1 | CR1: Dado que o supervisor está autenticado, quando acessar o Dashboard então o sistema deve exibir uma saudação personalizada com o nome do usuário e a data atual.
Critério de aceite 2 | CR2: Dado que o supervisor acessa o Dashboard, quando a tela for carregada então o sistema deve exibir quatro cards de indicadores: Total Rebanho, Tarefas Hoje, Mortes no Mês e Chamados Abertos.
Critério de aceite 3 | CR3: Dado que os cards de indicadores são exibidos, quando houver dados disponíveis então o sistema deve apresentar variações positivas em verde e dados que requerem atenção em vermelho ou laranja.
Critério de aceite 4 | CR4: Dado que o supervisor está no Dashboard, quando visualizar a seção de Retiros então o sistema deve exibir um card individual por retiro contendo nome do retiro, total de rebanho e nome do capataz responsável.
Critério de aceite 5 | CR5: Dado que o supervisor está no Dashboard, quando utilizar os filtros de Retiro e Prioridade então o sistema deve refinar os dados exibidos conforme os critérios selecionados.
Critério de aceite 6 | CR6: Dado que não existem dados disponíveis para os indicadores, quando a tela for carregada então o sistema deve informar que não há dados para exibir.
Critério de aceite 7 | CR7: Dado que ocorre falha ao carregar os dados do Dashboard, quando o supervisor acessar a tela então o sistema deve exibir uma mensagem de erro clara.

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>
<br>

# <a name="c3"></a>3. Projeto da Aplicação Web 

## 3.1. Requisitos do Sistema 

&ensp;Esta seção apresenta os requisitos do sistema da PecSync, traduzindo em especificações verificáveis as necessidades operacionais identificadas no contexto da BrPec Agropecuária S.A. Os requisitos derivam diretamente do diagnóstico realizado nas seções anteriores, das dores mapeadas nas personas, das restrições de conectividade dos retiros e do fluxo informacional fragmentado que a solução se propõe a reestruturar  e estabelecem a base técnica para o desenvolvimento, a validação e a evolução do sistema ao longo das sprints.


### 3.1.1. Requisitos Funcionais

&ensp; Os requisitos funcionais a seguir foram priorizados e ordenados a partir dos fluxos centrais da operação da BrPec, considerando o perfil de cada ator do sistema. Cada requisito é verificável por testes funcionais, ou seja, ou o sistema executa o comportamento descrito, ou não executa, sem margem para interpretação parcial.

<div align="center">
  <sup>Quadro 20 – Requisitos Funcionais</sup>
</div>

| ID    | Descrição | Prioridade | Status       | RN Associada |
|-------|-----------|------------|--------------|--------------|
| RF001 | O sistema deve permitir que usuários com os papéis de Gerente, Supervisor ou Time de Infraestrutura realizem autenticação básica informando nome de usuário e senha pré-cadastrados, sem etapas de autocadastro.       | Alta       | Implementado |  RN01, RN02 |
| RF002 | O sistema deve permitir que Capatazes acessem suas respectivas interfaces por seleção de identificação operacional, sem necessidade de senha, sendo o Capataz associado ao retiro. | Alta      | Implementado    | RN02 |
| RF003 | O sistema deve redirecionar o usuário autenticado ou identificado para a interface correspondente ao seu perfil (Gerente, Supervisor, Capataz ou Time de Infraestrutura).       | Alta      | Implementado    | RN02, RN03 |
| RF004 | O sistema deve permitir que um Supervisor ou Gerente autenticado crie uma tarefa, informando título, descrição, data, recorrência (diária, semanal ou mensal), nível de prioridade, e a atribua a um retiro.       | Alta      | Implementado    | RN03, RN04, RN05 |
| RF005 | O sistema deve permitir que um Supervisor ou Gerente autenticado visualize todas as tarefas atribuídas em uma única interface.       | Alta      | Implementado    | RN05 |
| RF006 | O sistema deve permitir que o Capataz acesse o histórico de seus próprios registros e os edite ou exclua, desde que o período de competência esteja aberto.       | Alta      | Implementado    |  RN07, RN19, RN20 |
| RF007 | O sistema deve ocultar automaticamente, na visão do Capataz, os registros de períodos de competência anteriores após o fechamento mensal, exibindo apenas os registros do período corrente.       | Alta      | Parcialmente implementado    | RN07 |
| RF008 | O sistema deve permitir que um Supervisor ou Gerente autenticado exporte os dados do rebanho em formato CSV/Excel.       | Alta      | Implementado    | RN11, RN12 |
| RF009 | O sistema deve permitir que o Capataz visualize a lista de tarefas que lhe foram atribuídas em determinado dia.       | Alta      | Implementado    | RN02 |
| RF010 | O sistema deve permitir que o Capataz submeta um registro digital de nascimentos, óbitos e transferências no rebanho em determinado dia.       | Alta      | Implementado    |   RN03, RN06, RN08, RN13, RN14, RN15 |
| RF011 | O sistema deve permitir que um Supervisor ou Gerente autenticado filtre as tarefas por retiro e/ou data.       | Média      | Implementado    |  RN05 |
| RF012 | O sistema deve permitir que um Supervisor ou Gerente autenticado visualize o painel de dados zootécnicos do rebanho em todos os retiros.       | Média      |  Implementado    |  RN03, RN07 |
| RF013 | O sistema deve permitir que um Supervisor ou Gerente autenticado filtre os dados zootécnicos por retiro, tipo de dado (transferência, óbito ou nascimento), categoria dos animais e período (data inicial e data final).       | Média      | implementado    | RN12 |
| RF014 | O sistema deve permitir que o Capataz registre observações textuais e anexe arquivos complementares (fotos) ao submeter um registro digital como evidência. | Média | Implementado | RN06 |
| RF015 | O sistema deve permitir que um Supervisor, Gerente, membro do Time de Infraestrutura identificado ou Capataz identificado abra um chamado de manutenção direcionado ao Time de Infraestrutura. | Média | Implementado | RN09 |
| RF016 | O sistema deve permitir que sejam anexados arquivos complementares (imagens ou vídeos) ao abrir um chamado (ticket).       | Média      | Implementado    | RN18 |
| RF017 | O sistema deve permitir que um membro identificado do Time de Infraestrutura visualize todos os chamados de manutenção abertos e direcionados ao seu time.       | Média      | Implementado    |  RN10 |
| RF018 | O sistema deve permitir que um membro identificado do Time de Infraestrutura visualize os detalhes de um ticket, incluindo título, descrição, retiro, solicitante e data de abertura.       | Média      | Implementado    | RN10 |
| RF019 | O sistema deve permitir que um membro identificado do Time de Infraestrutura altere o status de um chamado para "Em andamento" ou "Concluído".       | Média      | Implementado    |   RN10 |
| RF020 | O sistema deve permitir que um usuário autenticado encerre sua sessão na plataforma.       | Baixa      | Implementado    | RN17 |
| RF021 | O sistema deve permitir que Supervisor ou Gerente autenticado visualize o histórico consolidado de registros digitais para fins de acompanhamento e auditoria.       | Baixa      | Implementado    | RN07, RN11 |
| RF022 | O sistema deve permitir que um membro identificado do Time de Infraestrutura atribua um nível de prioridade (baixa, média ou alta) a um chamado recebido.       | Baixa      | Implementado    |  RN10 |
| RF023 | O sistema deve exibir os tickets ordenados pelo nível de prioridade atribuído, apresentando os de maior urgência no topo da lista.       | Baixa      | Implementado    | RN10 |
| RF024 | O sistema deve armazenar localmente os registros realizados quando o dispositivo estiver sem conexão à internet, sincronizando-os assim que a conexão for restabelecida.       | Baixa      | Implementado    | RN16 |

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

### 3.1.2. Regras de Negócio 

&ensp; As Regras de Negócio (RN) definem as restrições, condições e comportamentos que o sistema deve respeitar para garantir a integridade e a consistência das operações. Elas derivam diretamente dos Requisitos Funcionais e estabelecem os limites dentro dos quais cada perfil de usuário pode interagir com a plataforma. Cada regra acima é redigida de forma implementável e testável, com correspondência explícita ao requisito que regulamenta.

<div align="center">
  <sup>Quadro 21 – Regras de Negócio</sup>
</div>

| ID | Descrição | RF Associado |
|------|-----------|--------------|
| RN01 | Não é permitido cadastrar dois usuários com o mesmo nome de usuário, independentemente do perfil. | RF001 |
| RN02 | Um usuário com perfil Capataz só pode acessar a interface do retiro ao qual está vinculado; o acesso às interfaces de Gerente, Supervisor e Time de Infraestrutura deve ser bloqueado. | RF002, RF003 |
| RN03 | Um usuário com perfil Time de Infraestrutura não pode criar tarefas, submeter registros zootécnicos nem visualizar o painel gerencial ou de dados zootécnicos. | RF003, RF004, RF010, RF012 |
| RN04 | Uma tarefa deve obrigatoriamente conter título, data e retiro atribuído no momento da criação; a ausência de qualquer um desses campos deve bloquear o cadastro. | RF004 |
| RN05 | Somente usuários com perfil Supervisor ou Gerente podem criar, visualizar em nível gerencial e filtrar tarefas por retiro ou data. | RF004, RF005, RF011 |
| RN06 | Um registro digital de óbito só pode ser submetido se acompanhado de ao menos um arquivo de evidência em anexo; a ausência de comprovação deve bloquear o envio. | RF010, RF014 |
| RN07 | O histórico exibido ao Capataz é limitado ao período de competência corrente. Registros de períodos anteriores ficam disponíveis apenas para Supervisores e Gerentes, em modo leitura, para fins de auditoria e acompanhamento. | RF006, RF007, RF021 |
| RN08 | Em um registro de transferência, o retiro de origem e o retiro de destino devem ser obrigatoriamente diferentes; o sistema deve rejeitar registros em que os dois campos indiquem o mesmo retiro. | RF010 |
| RN09 | Um chamado só pode ser criado se possuir título e descrição preenchidos; campos obrigatórios em branco devem bloquear o envio. | RF015 |
| RN10 | Somente membros do Time de Infraestrutura podem visualizar a lista detalhada dos chamados encaminhados ao seu time, definir prioridade, alterar status e visualizar os chamados ordenados pela urgência; o solicitante pode apenas acompanhar o andamento, sem modificar o chamado após o envio. | RF017, RF018, RF019, RF022, RF023 |
| RN11 | Somente usuários com perfil Supervisor ou Gerente podem exportar dados do rebanho; Capataz e Time de Infraestrutura não possuem permissão de exportação. | RF008 |
| RN12 | A data inicial do filtro de período não pode ser posterior à data final; o sistema deve bloquear a exportação ou filtragem caso o intervalo seja inválido. | RF008, RF013 |
| RN13 | Todo registro zootécnico deve conter obrigatoriamente a data do evento, o retiro de origem e a quantidade de animais; registros com qualquer um desses campos ausentes não podem ser submetidos. | RF010 |
| RN14 | O campo de quantidade de animais em qualquer registro zootécnico deve ser um valor inteiro maior que zero; valores iguais a zero ou negativos devem ser rejeitados. | RF010 |
| RN15 | A data de um evento zootécnico não pode ser posterior à data atual do dispositivo; o sistema deve rejeitar registros com data futura. | RF010 |
| RN16 | Em caso de conflito de sincronização entre um registro local e um registro já existente no servidor com o mesmo identificador, o sistema deve priorizar o registro do servidor e notificar o usuário sobre o conflito. | RF024 |
| RN17 | Ao encerrar a sessão, o sistema deve invalidar o contexto de acesso do usuário e impedir o uso das áreas restritas até que uma nova identificação seja realizada. | RF020 |
| RN18 | Arquivos anexados a chamados devem estar vinculados a um chamado existente e respeitar os formatos de mídia aceitos pela plataforma sendo eles imagem ou vídeos. | RF016 |
| RN19 | Um registro zootécnico somente pode ser editado ou excluído enquanto o período de competência estiver aberto.| RF006 |
| RN20 | Somente o Capataz que originou o registro pode editá-lo ou excluí-lo. Supervisores e Gerentes têm acesso de leitura aos registros, mas não possuem permissão de alteração. | RF006 |

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

### 3.1.3. Requisitos Não Funcionais — ISO/IEC 25010

&ensp; Os requisitos não funcionais a seguir estabelecem os critérios de qualidade da solução PecSync com base nas oito características de qualidade do produto definidas pela norma ISO/IEC 25010: adequação funcional, eficiência de desempenho, compatibilidade, usabilidade, confiabilidade, segurança, manutenibilidade e portabilidade. Cada requisito foi redigido de forma mensurável e testável, considerando o contexto operacional da BrPec, marcado por uso em campo, múltiplos perfis operacionais, necessidade de rastreabilidade dos registros e operação offline.


#### 3.1.3.1. Tabela de Requisitos Não Funcionais

<div align="center">
  <sup>Quadro 22 – Requisitos Não Funcionais</sup>
</div>

| ID | Eixo ISO/IEC 25010 | Requisito | Métrica / Critério | Como atendido |
|----|--------------------|-----------|--------------------|---------------|
| RNF001 | Adequação funcional | O sistema deve suportar integralmente os fluxos críticos do PecSync, cobrindo identificação do usuário, gestão de tarefas, registro zootécnico, consulta e manutenção do histórico de registros, consulta de dados consolidados e tratamento de chamados, sem depender de controle paralelo em papel ou planilha para concluir a operação. | 100% dos cenários principais dos casos de uso UC01 a UC07 devem ser executados com sucesso em testes de aceite, do início ao fim, sem necessidade de artefatos externos para completar o fluxo. | Modelagem funcional aderente ao minimundo, às personas, aos RF e às RN, com rastreabilidade entre casos de uso, endpoints, critérios de aceite e testes. |
| RNF002 | Eficiência de desempenho | O sistema deve manter tempo de resposta adequado nos fluxos críticos de consulta e escrita, mesmo sob uso simultâneo dos perfis operacionais previstos para o MVP. | Em ambiente de homologação, 95% das requisições aos endpoints críticos (`/api/tarefas`, `/api/registros`, `/api/registros/exportacao`, `/api/chamados`) devem responder em até 500 ms para leituras e até 700 ms para escritas, com base de até 10 mil registros zootécnicos e até 50 usuários concorrentes, sendo 35 em leitura e 15 em escrita. | Otimização de consultas, indexação, paginação, controle de concorrência no backend e validação por testes de carga nos fluxos críticos. |
| RNF003 | Compatibilidade | O sistema deve manter interoperabilidade e consistência entre os dados registrados offline no cliente, os dados persistidos no backend e os dados disponibilizados para exportação gerencial. | 100% dos registros válidos criados offline devem ser sincronizados com o servidor sem necessidade de edição manual, preservando estrutura, valores e vínculo com o retiro de origem; além disso, 100% das exportações CSV/Excel geradas a partir dos filtros aplicados devem manter colunas, tipos de informação e ordenação compatíveis com a visualização consolidada. | Uso de contrato único de dados entre cliente e backend, fila de sincronização, serialização consistente dos registros e geração padronizada dos arquivos exportáveis. |
| RNF004 | Usabilidade | O sistema deve permitir que o Capataz realize o registro de movimentações do rebanho de forma simples, rápida e compreensível em contexto de campo e baixa alfabetização digital. | Em teste de usabilidade, pelo menos 90% dos usuários do perfil Capataz devem concluir um registro de nascimento, óbito ou transferência em até 90 segundos, com no máximo 1 erro recuperável, sem necessidade de treinamento prévio formal, em fluxo contínuo e com no máximo 1 mudança de tela até a confirmação do envio. | Interface mobile-first orientada a fluxo único, linguagem objetiva, botões de alto contraste, redução de digitação e organização dos campos por tipo de registro. |
| RNF005 | Confiabilidade | O sistema deve preservar a integridade, a persistência e a recuperabilidade dos registros realizados em campo, inclusive em cenários de falha de conectividade, recarregamento da página ou reinicialização da aplicação. | 100% dos registros salvos localmente e ainda não sincronizados devem permanecer disponíveis após recarregamento da página ou reinício da aplicação no mesmo dispositivo, 100% desses registros devem ser sincronizados exatamente uma vez após reconexão e 0% dos registros válidos podem ser duplicados ou perdidos nos testes de sincronização. | Persistência local durável, fila de sincronização idempotente, controle de estado do registro, tratamento de conflitos e reprocessamento seguro da fila pendente. |
| RNF006 | Segurança | O sistema deve restringir o acesso às funcionalidades e aos dados conforme o perfil operacional do usuário e o contexto de autorização definido nas regras de negócio. | Em testes de autorização, 100% das tentativas de acesso indevido por perfil incompatível devem ser bloqueadas com resposta apropriada, e 100% das sessões encerradas devem impedir novo acesso a áreas restritas sem nova autenticação. | Controle de acesso por perfil, validação de sessão, proteção de endpoints e aplicação centralizada das RN de autorização na camada de serviço. |
| RNF007 | Manutenibilidade | O sistema deve permitir evolução e manutenção das regras de negócio com baixo acoplamento entre interface, domínio e persistência, preservando organização arquitetural e testabilidade da solução. | 100% das regras de negócio devem estar implementadas fora da camada de interface, e a camada de domínio/serviço deve manter cobertura mínima de 80% de testes unitários. | Arquitetura em camadas, centralização das regras em serviços, modularização e testes automatizados. |
| RNF008 | Portabilidade | O sistema deve operar de forma funcional nos navegadores e dispositivos priorizados para uso em escritório e em campo, preservando responsividade e capacidade de operação offline nas plataformas-alvo. | O sistema deve executar sem falhas críticas os fluxos UC01, UC02, UC03, UC04, UC05, UC06 e UC07 em Google Chrome 120+ no Android, Google Chrome 120+ no desktop e Safari 17+ no iOS, mantendo criação local de registros mesmo sem conexão ativa. | Aplicação web responsiva, testes cruzados em navegadores-alvo, uso de tecnologias compatíveis com operação móvel e suporte a persistência local para uso offline. |

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

#### 3.1.3.2. Justificativa e Derivação dos Requisitos por Eixo

**1) RNF001 - Adequação funcional**  
&ensp;O RNF001 assegura que os fluxos centrais do negócio estejam efetivamente cobertos pela aplicação, sem depender de artefatos paralelos para concluir as operações principais. Ele deriva diretamente do problema operacional da BrPec, no qual boletas em papel e planilhas externas geram atraso, retrabalho e perda de rastreabilidade. Relaciona-se aos requisitos funcionais RF001 a RF024, em especial aos fluxos de acesso, tarefas, registros, histórico, consulta, exportação e chamados, e às regras RN04, RN07, RN09 e RN10, que condicionam a completude correta desses fluxos.

**Critério de aceite:** todos os cenários principais dos casos de uso UC01 a UC07 devem ser executados integralmente em teste de aceite.

---

**2) RNF002 - Eficiência de desempenho**  
&ensp;O RNF002 foi definido a partir da necessidade de resposta rápida nos fluxos de consulta e registro, especialmente para supervisores e gerentes que dependem da leitura de dados consolidados e para capatazes que registram informações em campo. Também incorpora a preocupação anterior com capacidade operacional, considerando uso simultâneo por múltiplos atores do MVP. Relaciona-se aos RF004, RF005, RF006, RF010, RF012, RF013, RF017 e RF018.

**Critério de aceite:** 95% das requisições dos endpoints críticos devem responder dentro dos limites estabelecidos em homologação, considerando o perfil de carga simultânea definido para o MVP.

---

**3) RNF003 - Compatibilidade**  
&ensp;O RNF003 deriva da necessidade de integração consistente entre a operação local offline, a persistência posterior no backend e a disponibilização estruturada das informações para exportação gerencial. Assim, ele cobre tanto a sincronização correta dos registros produzidos em campo quanto a compatibilidade entre os dados consolidados exibidos na aplicação e os arquivos CSV/Excel gerados para uso externo. Sua principal relação funcional está com RF008, RF010, RF013 e RF024, enquanto sua relação com regras de negócio ocorre especialmente em RN12, RN13, RN14, RN15 e RN16.

**Critério de aceite:** todo registro válido produzido offline deve ser sincronizado com preservação de estrutura e valores, e toda exportação gerada a partir dos filtros aplicados deve permanecer compatível com a visualização consolidada correspondente.

---

**4) RNF004 - Usabilidade**  
&ensp;O RNF004 foi definido com base no perfil do Capataz, que opera em ambiente de campo, sob pressão de tempo, luminosidade variável e baixa familiaridade digital. Ele preserva a preocupação anterior com fluxo enxuto e poucas interações obrigatórias, reduzindo esforço cognitivo e chance de erro no registro. Está diretamente ligado aos RF009, RF010 e RF014 e contribui para reduzir erros de preenchimento e retrabalho operacional.

**Critério de aceite:** pelo menos 90% dos usuários do perfil Capataz concluem o fluxo de registro dentro do tempo, limite de erro e restrição de navegação definidos.

---

**5) RNF005 - Confiabilidade**  
&ensp;O RNF005 responde à necessidade de garantir que os dados registrados em campo não sejam perdidos nem duplicados, mesmo quando houver oscilação de conexão, recarregamento da página ou reinício da aplicação. Ele incorpora explicitamente a preocupação anterior com recuperação dos dados locais ainda não sincronizados. Relaciona-se diretamente aos RF006, RF010 e RF024, bem como às regras RN16, RN19 e RN20, que impactam a persistência, a integridade e a manutenção dos registros ao longo do período de competência.

**Critério de aceite:** registros pendentes devem persistir localmente após recarregamento ou reinício da aplicação, sincronizar exatamente uma vez após reconexão e não apresentar perda ou duplicação nos testes de sincronização.

---

**6) RNF006 - Segurança**  
&ensp;O RNF006 decorre da existência de múltiplos perfis operacionais com permissões distintas e restrições explícitas de acesso. Está alinhado aos RF001, RF002, RF003, RF008, RF015, RF017, RF018, RF019, RF020, RF022 e RF023, além das regras RN02, RN03, RN10, RN11 e RN17.

**Critério de aceite:** nenhuma tentativa de acesso indevido deve resultar em execução da operação protegida, e sessões encerradas não devem permitir reentrada em áreas restritas sem nova autenticação.

---

**7) RNF007 - Manutenibilidade**  
&ensp;O RNF007 deriva da necessidade de evoluir a solução ao longo das sprints sem comprometer a consistência das regras do negócio. Ele preserva a preocupação anterior com suportabilidade, exigindo que as regras permaneçam centralizadas, desacopladas da interface e cobertas por testes que reduzam regressões durante a evolução do sistema. Está alinhado transversalmente a todo o conjunto de RF e RN, pois exige que validações como RN04, RN06, RN08, RN12, RN13, RN14 e RN15 sejam implementadas de forma centralizada e testável.

**Critério de aceite:** regras de negócio isoladas da interface e cobertura mínima de testes unitários na camada de domínio/serviço.

---

**8) RNF008 - Portabilidade**  
&ensp;O RNF008 foi definido a partir do contexto de uso híbrido da solução, com acesso por dispositivos móveis em campo e por estações de trabalho no escritório. Ele preserva a preocupação anterior com restrições de design da solução, especialmente responsividade, compatibilidade mobile e operação offline. Relaciona-se principalmente aos fluxos dos RF001 a RF018 e RF024, pois esses representam as operações essenciais que precisam permanecer funcionais nos ambientes priorizados.

**Critério de aceite:** execução sem falhas críticas dos fluxos principais nos navegadores-alvo definidos, mantendo criação local de registros mesmo sem conexão ativa.

---

&ensp;Os requisitos não funcionais apresentados estabelecem os critérios de qualidade do sistema, garantindo que a solução atenda não apenas às funcionalidades previstas, mas também às condições reais de uso no contexto do parceiro. Esses requisitos serão continuamente refinados ao longo das sprints, acompanhando a evolução técnica do sistema e o aprofundamento do entendimento das necessidades operacionais.

#### 3.1.3.3. Manifestação dos RNFs críticos nas visões do RM-ODP

&ensp; Para explicitar a relação entre os atributos de qualidade e as decisões arquiteturais da solução, os requisitos não funcionais críticos foram relacionados às visões do RM-ODP. Esse mapeamento evidencia em quais perspectivas do sistema cada requisito se manifesta de forma mais relevante, conectando necessidades de negócio, estruturas de informação, serviços computacionais, mecanismos de engenharia e escolhas tecnológicas.

<div align="center">
  <sup>Quadro 23 – Manifestação dos RNFs críticos nas visões do RM-ODP</sup>
</div>

| RNF | Visões do RM-ODP | Manifestação arquitetural |
|-----|------------------|---------------------------|
| RNF001 — Adequação funcional | Enterprise, Computational | Representa o atendimento efetivo dos fluxos operacionais prioritários da BrPec e sua materialização em serviços e casos de uso aderentes aos RF e RN definidos. |
| RNF002 — Eficiência de desempenho | Computational, Engineering, Technology | Manifesta-se na modelagem dos endpoints críticos, no controle de latência, no desenho das consultas, no tratamento de concorrência e nas otimizações de infraestrutura e acesso a dados. |
| RNF003 — Compatibilidade | Information, Computational, Engineering | Relaciona-se à consistência estrutural entre os dados produzidos offline no cliente, os dados recebidos e processados pelo backend e os dados gerados para exportação, exigindo contratos estáveis e mecanismos de sincronização compatíveis. |
| RNF004 — Usabilidade | Enterprise, Computational | Decorre das condições reais de uso em campo e se manifesta no desenho dos fluxos de interação, especialmente no registro zootécnico realizado pelo Capataz. |
| RNF005 — Confiabilidade | Information, Engineering, Technology | Exige persistência local durável, fila de sincronização idempotente, recuperação de registros pendentes e controle de duplicidade ou perda de dados. |
| RNF006 — Segurança | Enterprise, Computational, Technology | Decorre das restrições de acesso por perfil operacional e se manifesta nas validações de autenticação, autorização, sessão e proteção dos endpoints. |
| RNF007 — Manutenibilidade | Computational, Engineering | Exige separação entre interface, regras de negócio e persistência, favorecendo modularização, teste isolado das regras e evolução controlada da solução. |
| RNF008 — Portabilidade | Engineering, Technology | Orienta a solução para compatibilidade com os navegadores e dispositivos priorizados, além de influenciar escolhas de implementação responsiva e suporte a recursos offline. |

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

---

### 3.1.4. Matriz RF → RN → Endpoint 

&ensp; A matriz a seguir apresenta a cobertura entre os Requisitos Funcionais, as Regras de Negócio que os regulamentam e os endpoints que os implementam. Ela serve como referência de rastreabilidade entre as camadas de requisito e implementação técnica.

<div align="center">
  <sup>Quadro 24 – Matriz RF → RN → Endpoint </sup>
</div>

| RF | RN Associadas | Endpoint | Método |
|----|---------------|----------|--------|
| RF001 | RN01, RN02 | `/api/login` | POST |
| RF001 | RN01, RN02, RN03 | `/api/cadastro` | POST |
| RF002 | RN01, RN02 | `/api/login` | POST |
| RF003 | RN01, RN02 | `/api/login` | POST |
| RF004 | RN04, RN05 | `/api/tarefas` | POST |
| RF004 | RN04, RN05 | `/api/tarefas/:id` | PUT |
| RF004 | RN05 | `/api/tarefas/:id` | DELETE |
| RF005 | RN05 | `/api/tarefas` | GET |
| RF006 | RN06, RN08, RN13, RN14, RN15, RN19, RN20 | `/api/registros/:id` | PUT |
| RF006 | RN19, RN20 | `/api/registros/:id` | DELETE |
| RF008 | RN11, RN12 | `/api/registros/exportacao` | GET |
| RF009 | RN05 | `/api/tarefas` | GET |
| RF010 | RN06, RN08, RN13, RN14, RN15 | `/api/registros` | POST |
| RF011 | RN05 | `/api/tarefas` | GET |
| RF014 | RN06, RN08, RN13, RN14, RN15 | `/api/registros` | POST |
| RF015 | RN09 | `/api/chamados` | POST |
| RF016 | RN18 | `/api/chamados/anexos` | POST |
| RF017 | RN10 | `/api/chamados` | GET |
| RF018 | RN10 | `/api/chamados/:id` | GET |
| RF019 | RN10 | `/api/chamados/:id/status` | PATCH |
| RF022 | RN10 | `/api/chamados/:id/prioridade` | PATCH |
| RF023 | RN10 | `/api/chamados` | GET |
| RF024 | RN16 | `/api/sync/deltas` | POST |

<div align="center">
  <sup>Fonte: Próprios autores (2026). </sup>
</div>

## 3.2. Arquitetura 

### 3.2.1. Arquitetura em Camadas  <a id="arquitetura-camadas"></a>

&ensp;A PecSync opera em um contexto no qual registros zootécnicos e operacionais são produzidos no campo, processados segundo regras do domínio e posteriormente consolidados para validação, consulta e suporte à tomada de decisão. Esse fluxo exige uma arquitetura capaz de controlar como os dados circulam pela aplicação, definir responsabilidades técnicas de forma explícita e garantir que as validações operacionais permaneçam centralizadas, evitando dependências indevidas entre componentes do sistema.

&ensp;Para atender a essa necessidade, a aplicação adota uma arquitetura em camadas baseada no padrão `Controller–Service–Repository`, responsável por estruturar o fluxo interno de processamento e separar responsabilidades entre entrada de requisições, execução de regras de negócio e persistência dos dados. Essa organização se fundamenta nos princípios de separação de responsabilidades e desacoplamento entre componentes discutidos por Fowler <sup>[23](#ref23)</sup>, favorecendo manutenção, rastreabilidade técnica e evolução estrutural da aplicação ao evitar concentração indevida de responsabilidades em um mesmo ponto do sistema.

&ensp;Como referência conceitual, a organização do sistema parte dos princípios do padrão `MVC (Model–View–Controller)`, amplamente utilizado no desenvolvimento web para separar interface, controle e representação dos dados.<sup>[26](#ref26)</sup> Entretanto, devido à necessidade de estruturar explicitamente o processamento do backend e centralizar regras do domínio pecuário, a PecSync adota uma especialização dessa abordagem por meio do padrão `Controller–Service–Repository`. Nesse modelo, os Controllers recebem requisições provenientes da interface web/mobile, os Services executam regras de negócio e coordenam fluxos operacionais, os Repositories encapsulam a persistência dos dados e os Models representam as entidades compartilhadas entre as camadas.

#### 3.2.1.1. Organização do Fluxo Arquitetural

&ensp;A Figura a seguir apresenta a organização do fluxo arquitetural da PecSync segundo a arquitetura em camadas adotada. O diagrama representa o caminho percorrido pelas requisições desde a entrada dos dados na interface web/PWA até sua persistência no banco relacional, evidenciando a separação de responsabilidades entre as camadas e a direção das dependências internas da aplicação.

<div align="center">
<p>Figura 13 – Organização do Fluxo Arquitetural da PecSync.</p>
<img src="../assets/documentação/computação/fluxo_arquitetural_pecsync.png" width="100%">
<p>Fonte: Próprios autores (2026).</p>
</div>

&ensp;Caso a visualização da figura esteja comprometida, recomenda-se acessar a versão em alta resolução no [Google Drive](https://drive.google.com/file/d/155cxTdrud0ww6N8hgrpeOzJbwdeXP_pP/view?usp=sharing).


&ensp;A partir desse fluxo, as responsabilidades da aplicação são distribuídas entre camadas com papéis específicos. Essa divisão evita que regras de negócio, tratamento de requisições e acesso aos dados fiquem concentrados no mesmo componente, mantendo o backend da aplicação mais organizado e previsível.

#### 3.2.1.2. Camadas e Responsabilidades Arquiteturais

&ensp;A arquitetura da PecSync organiza o processamento da aplicação em camadas especializadas, seguindo o fluxo `Cliente Web/PWA → Controller → Service → Repository → Banco Relacional SQL`. Essa organização é aplicada no backend em Node.js, TypeScript e Fastify, por meio de rotas, controllers, services, repositories, models e conexão com o banco relacional. Nesse modelo, o `Model` representa as entidades do domínio utilizadas pelas demais camadas, sem constituir uma etapa linear da requisição.

##### Cliente Web/PWA

&ensp;A camada Cliente Web/PWA representa o ponto de interação entre usuários e aplicação. Sua responsabilidade consiste em coletar dados operacionais, apresentar informações e acionar requisições ao backend, suportando fluxos relacionados ao registro zootécnico, tarefas, chamados de manutenção e consulta de informações do sistema. A capacidade PWA está implementada na solução, contemplando manifest, service worker e cache offline, garantindo suporte à operação em ambientes com conectividade limitada.

&ensp;Embora possa realizar validações básicas de interface, como obrigatoriedade de campos e consistência de formatos, regras relacionadas à autorização, permissões por perfil, vínculo entre usuários e retiros, consistência dos registros e restrições operacionais permanecem sob responsabilidade do backend, evitando que a interface se torne fonte de verdade para decisões críticas do sistema.

##### Controller

&ensp;A camada Controller atua como ponto de entrada das requisições enviadas à API. Sua responsabilidade consiste em receber parâmetros, validar aspectos estruturais da requisição, encaminhar o fluxo ao Service correspondente e devolver respostas padronizadas ao cliente.

&ensp;Arquiteturalmente, os Controllers coordenam a comunicação entre interface e regras de negócio, sem dependência direta com persistência ou validações operacionais extensas. Na PecSync, essa camada é organizada em controladores específicos para autenticação, registros zootécnicos, tarefas e chamados de manutenção.

##### Service

&ensp;A camada Service concentra regras de negócio e coordena fluxos operacionais da aplicação. Nela permanecem validações relacionadas a permissões por perfil, autenticação, consistência dos registros zootécnicos, criação e acompanhamento de tarefas, abertura e atualização de chamados e demais regras associadas ao domínio pecuário.

&ensp;Ao centralizar comportamentos críticos do sistema, essa camada evita duplicação de regras entre telas, Controllers e consultas ao banco de dados, assegurando consistência operacional independentemente do endpoint ou interface utilizada.

&ensp;O componente de sincronização offline integra-se à arquitetura por meio das camadas de rotas, controle e serviço, sendo responsável por consolidar operações realizadas sem conectividade e aplicá-las ao banco de dados quando a conexão é restabelecida. Sua posição na camada Service garante que as regras de negócio relacionadas à ordem e validação dos registros offline sejam respeitadas antes da persistência definitiva.

##### Repository

&ensp;A camada Repository encapsula operações de persistência, consulta e recuperação de dados, abstraindo detalhes relacionados ao mecanismo de armazenamento utilizado pela aplicação. Essa separação impede que Controllers e Services dependam diretamente da estrutura física do banco ou da implementação das consultas SQL.

&ensp;No contexto da PecSync, os Repositories operam sobre entidades relacionadas a usuários, registros zootécnicos, tarefas e chamados, realizando operações de criação, consulta, atualização e remoção quando previstas pelos fluxos da aplicação. Essa camada permite evolução das consultas e otimizações de acesso sem alterar regras operacionais concentradas nos Services.

##### Model

&ensp;A camada Model representa as entidades do domínio utilizadas ao longo do processamento da aplicação, estruturando conceitos centrais do sistema, como usuários, tarefas, registros zootécnicos e chamados de manutenção.

&ensp;No contexto arquitetural, os Models funcionam como representação consistente dos dados manipulados pelas demais camadas, favorecendo padronização semântica, tipagem das estruturas principais e alinhamento entre regras operacionais, persistência e domínio da aplicação.

##### Banco Relacional SQL

&ensp;O Banco Relacional SQL constitui a camada responsável pela persistência dos dados da aplicação, armazenando informações estruturadas e sustentando mecanismos de integridade, relacionamento e consistência transacional.

&ensp;Essa camada suporta dados críticos do sistema, incluindo usuários, tarefas, registros zootécnicos, chamados e informações associadas aos fluxos operacionais, e opera em conjunto com os Repositories para garantir armazenamento confiável, integridade e rastreabilidade das informações persistidas.

<div align="center">
  <sup>Quadro 25 – Síntese das responsabilidades das camadas da arquitetura da PecSync.</sup>
</div>

| Camada | Papel arquitetural | Aplicação no PecSync |
|---|---|---|
| Cliente Web/PWA | Entrada, visualização e envio de informações; capacidade PWA implementada com manifest, service worker e cache offline | Registro zootécnico, tarefas, chamados e consultas operacionais |
| Controller | Coordenação da entrada e saída das requisições | Autenticação, registros, tarefas e chamados |
| Service | Centralização das regras de negócio e fluxos operacionais | Permissões, autenticação, validações de registros, tarefas e chamados |
| Repository | Persistência, consulta e recuperação de dados | Acesso a usuários, tarefas, registros zootécnicos e chamados |
| Model | Representação das entidades do domínio | Usuário, Tarefa, RegistroZootecnico, Chamado e entidades associadas |
| Banco Relacional SQL | Persistência e integridade dos dados | Relacionamentos, constraints, índices e armazenamento transacional |

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

#### 3.2.1.3. Decisões Arquiteturais e Relação com Requisitos Não Funcionais

&ensp;A adoção da arquitetura em camadas no padrão `Controller–Service–Repository` decorre da necessidade de estruturar o processamento interno da PecSync de forma previsível, desacoplada e aderente às condições operacionais da BrPec. Considerando que a aplicação processa registros zootécnicos, permissões por perfil, tarefas operacionais, chamados de manutenção e sincronização de dados, tornou-se necessário separar explicitamente entrada de requisições, regras do domínio e persistência das informações.

&ensp;A centralização das regras operacionais na camada `Service` reduz duplicação de comportamento entre interfaces, endpoints e fluxos distintos, garantindo que validações do domínio permaneçam executadas de forma uniforme independentemente do ponto de entrada da aplicação. Da mesma forma, a separação da camada `Repository` abstrai detalhes de persistência e reduz dependência direta entre regras operacionais e armazenamento, permitindo evolução técnica das consultas e otimizações de acesso aos dados sem impacto significativo sobre o restante do sistema.

&ensp;Sob a perspectiva dos requisitos não funcionais, a arquitetura adotada sustenta diretamente atributos previamente definidos para a solução, especialmente aqueles relacionados à eficiência, confiabilidade, segurança, manutenibilidade e portabilidade, reforçando a rastreabilidade entre decisões técnicas e objetivos operacionais do sistema.

<div align="center">
  <sup>Quadro 26 – Rastreabilidade entre decisões arquiteturais e RNFs da PecSync.</sup>
</div>

| Decisão arquitetural | Justificativa técnica | RNFs relacionados |
|---|---|---|
| Centralização das regras na camada `Service` | Mantém validações operacionais desacopladas da interface, reduz duplicação de comportamento e favorece consistência das regras do domínio | RNF007 — Manutenibilidade; RNF006 — Segurança |
| Validações críticas executadas no backend | Garante autenticação, autorização e restrições operacionais independentemente da interface utilizada | RNF006 — Segurança |
| Persistência encapsulada em `Repository` | Permite otimização de consultas, índices e acesso aos dados sem alterar regras operacionais | RNF002 — Eficiência de desempenho; RNF007 — Manutenibilidade |
| Organização em camadas desacopladas | Facilita evolução incremental, manutenção corretiva e isolamento de mudanças | RNF007 — Manutenibilidade |
| Serviços dedicados à sincronização e persistência | Apoiam controle de inconsistências, recuperação de registros pendentes e armazenamento confiável | RNF005 — Confiabilidade |
| Estrutura compatível com Web/PWA e backend desacoplado | Favorece execução consistente em diferentes dispositivos e suporte ao uso híbrido da aplicação | RNF008 — Portabilidade |

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

#### 3.2.1.4. Contribuição para Atributos de Qualidade da ISO/IEC 25010

&ensp;Além de sustentar requisitos funcionais e operacionais da aplicação, a arquitetura em camadas adotada pela PecSync contribui diretamente para atributos de qualidade descritos pela norma ISO/IEC 25010, especialmente manutenibilidade, confiabilidade, segurança, adequação funcional e compatibilidade. Esses atributos decorrem da forma como responsabilidades, regras operacionais e persistência são distribuídas entre as camadas do sistema.

&ensp;A separação entre `Controller`, `Service` e `Repository` fortalece a manutenibilidade (*Maintainability*), reduzindo acoplamento entre componentes e permitindo que alterações relacionadas a regras operacionais, persistência ou endpoints ocorram de maneira mais isolada e previsível. A centralização de regras na camada `Service` também favorece a confiabilidade (*Reliability*), pois reduz inconsistências decorrentes da duplicação de validações e garante comportamento uniforme independentemente do fluxo utilizado.

&ensp;Sob a perspectiva de segurança (*Security*), permissões, autenticação e validações críticas permanecem concentradas no backend, reduzindo dependência da interface para controle de operações sensíveis e mitigando riscos associados a validações exclusivamente client-side. A organização arquitetural também fortalece a adequação funcional (*Functional Suitability*), ao assegurar que regras relacionadas a registros zootécnicos, tarefas, chamados e exportação sejam executadas de forma consistente e alinhada às necessidades operacionais da BrPec.

&ensp;Por fim, a adoção de uma arquitetura desacoplada, compatível com uma aplicação web progressiva e com suporte ao funcionamento híbrido da solução, favorece atributos de compatibilidade (*Compatibility*), permitindo que fluxos prioritários permaneçam acessíveis em diferentes dispositivos e contextos operacionais. Essa relação entre arquitetura e atributos de qualidade encontra correspondência direta com os RNFs previamente estabelecidos para a solução.

<div align="center">
  <sup>Quadro 27 – Relação entre atributos da ISO/IEC 25010 e decisões arquiteturais da PecSync.</sup>
</div>

| Atributo ISO/IEC 25010 | Contribuição arquitetural | RNFs relacionados |
|---|---|---|
| Maintainability | Separação entre camadas reduz acoplamento e favorece evolução incremental da solução | RNF007 |
| Reliability | Regras centralizadas reduzem inconsistências operacionais e duplicação de validações | RNF005 |
| Security | Autenticação, autorização e restrições permanecem protegidas no backend | RNF006 |
| Functional Suitability | Regras do domínio permanecem alinhadas às operações previstas para o sistema | RNF001 |
| Compatibility | Estrutura favorece operação híbrida, Web/PWA e múltiplos contextos de uso | RNF008 |

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

&ensp;Em síntese, a arquitetura em camadas proposta para a PecSync estabelece uma estrutura técnica coerente para o processamento das operações do sistema, organizando responsabilidades, reduzindo acoplamento e favorecendo a aplicação consistente das regras do domínio. Ao relacionar decisões arquiteturais, requisitos não funcionais e atributos de qualidade, a seção consolida a base técnica que orientará a implementação, manutenção e evolução da solução ao longo do projeto.

### 3.2.2. Diagrama de Casos de Uso 

&ensp; A seguir, apresenta-se o diagrama UML de casos de uso do sistema PecSync, elaborado para representar, de forma sintética, as interações entre os atores identificados e as funcionalidades centrais da aplicação.

<div align="center">
<p>Figura 14 – Diagrama UML de casos de uso do sistema PecSync.</p>
<img src="../assets/documentação/computação/diagrama-uml-casos-de-uso-pecsync-atualizado.jpg" width="780">
<p>Fonte: Próprios autores (2026).</p>
</div>

&ensp; Caso a visualização da figura esteja comprometida, recomenda-se acessar a versão original no [Miro](https://miro.com/app/board/uXjVHaJXysI=/?share_link_id=510287018834), onde o diagrama pode ser examinado com maior nível de detalhe.

&ensp; O diagrama consolida os principais fluxos funcionais previstos para o sistema, cobrindo o acesso conforme perfil operacional, a gestão de tarefas, o registro e a consulta de históricos do rebanho, a consulta de dados consolidados e o gerenciamento de chamados de manutenção. Sua estrutura também dialoga com requisitos não funcionais relevantes para a solução, especialmente usabilidade, confiabilidade, segurança, manutenibilidade e operação offline.

&ensp; Nesta etapa do projeto, optou-se por não utilizar relações <<include>> no diagrama, pois não foram identificados subfluxos obrigatórios e estáveis, reutilizados de forma idêntica por múltiplos casos de uso, que justificassem esse acoplamento semântico. Os comportamentos complementares já modelados, como anexar evidências, registrar movimentação offline, exportar dados em CSV e anexar arquivos ao chamado, foram tratados como extensões por dependerem de condições específicas ou por representarem variações opcionais do fluxo principal. Concluiu-se, portanto, que o uso de <<extend>> descreve com maior precisão o estado atual da solução, enquanto relações <<include>> poderão ser incorporadas em iterações futuras caso surjam subprocessos obrigatórios compartilhados entre diferentes casos de uso.

### 3.2.2.1. Minimundo do Sistema

&ensp; O minimundo do PecSync corresponde ao recorte da operação pecuária da BrPec que será atendido pela aplicação web. Esse recorte concentra-se no fluxo de registro de eventos zootécnicos, na organização das tarefas operacionais, na abertura e no tratamento de chamados de manutenção e na consolidação dos dados necessários ao acompanhamento gerencial do rebanho.

&ensp; No cenário atual, parte relevante dessas informações ainda é registrada manualmente em papel e posteriormente transcrita para planilhas, o que gera retrabalho, atraso de atualização e risco de inconsistências. Assim, o sistema delimita como domínio os elementos diretamente envolvidos na origem, manutenção, consolidação e consulta dessas informações.

<div align="center">
<p>Quadro 28 – Elementos do minimundo do sistema PecSync.</p>
</div>

| Elemento | Papel no minimundo |
|---|---|
| Usuário operacional | Representa o indivíduo que interage com a aplicação conforme suas responsabilidades na operação. |
| Perfil de acesso | Representa o conjunto de permissões associado ao papel do usuário no sistema. |
| Retiro | Representa a unidade operacional à qual tarefas, registros e chamados estão vinculados. |
| Tarefa operacional | Representa uma atividade planejada para execução em um retiro, com data, prioridade e responsável operacional. |
| Registro zootécnico | Representa o lançamento de um evento relacionado ao rebanho, sujeito às regras de consistência, sincronização e manutenção por período de competência. |
| Tipo de registro zootécnico | Representa a natureza do evento registrado, podendo ser nascimento, óbito ou transferência. |
| Evidência | Representa o arquivo complementar anexado a registros zootécnicos ou chamados para apoiar comprovação e rastreabilidade. |
| Chamado de manutenção | Representa uma solicitação operacional destinada ao Time de Infraestrutura para tratamento de problemas ou demandas da fazenda. |
| Status do chamado | Representa o estado de acompanhamento do chamado ao longo do seu ciclo de atendimento. |
| Prioridade do chamado | Representa o nível de urgência atribuído ao chamado para orientar seu tratamento. |
| Inventário consolidado do rebanho | Representa a base de dados consolidada a partir dos registros zootécnicos persistidos e sincronizados pela aplicação. |

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

&ensp; Nesse minimundo, o Capataz atua como principal origem dos registros de campo, o Supervisor planeja tarefas, acompanha sua execução e analisa evidências operacionais, o Gerente utiliza os dados consolidados para acompanhamento gerencial e o Time de Infraestrutura trata chamados operacionais. O funcionamento offline da aplicação não é tratado como elemento do domínio, mas como característica de qualidade da solução, refletida principalmente nos requisitos não funcionais de compatibilidade, confiabilidade e portabilidade.

### 3.2.2.2. Atores do Sistema

&ensp; Os atores do sistema representam os perfis que interagem diretamente com a aplicação PecSync, definidos a partir da estrutura operacional da BRPec e de suas responsabilidades nos fluxos de execução, registro e gestão das atividades.

#### a) Capataz

&ensp; O **Capataz** se caracteriza como responsável pelo registro das informações no campo. Sua atuação inclui a execução de tarefas atribuídas, o envio de registros zootécnicos e o envio de evidências. Além disso, o capataz pode abrir tickets operacionais para reportar problemas ou demandas identificadas durante a execução das atividades.


#### b) Supervisor

&ensp; O **Supervisor** atua no acompanhamento das atividades de campo, sendo responsável por atribuir tarefas, monitorar o andamento da execução, analisar evidências operacionais e garantir que as operações estejam alinhadas ao planejamento estabelecido.


#### c) Gerente

&ensp; O **Gerente** possui uma visão mais estratégica da operação, sendo responsável pelo planejamento das atividades, acompanhamento consolidado das informações e suporte à tomada de decisão com base nos dados gerados pelo sistema.


#### d) Time de Infraestrutura

&ensp; O **Time de Infraestrutura** é um ator de suporte, responsável por atender às demandas operacionais reportadas por meio de tickets enviados pelos atores descritos acima, atuando na resolução de problemas relacionados à estrutura física e operacional da fazenda.

---

### 3.2.2.3. Especificação dos Casos de Uso

&ensp; A seguir, são apresentados os casos de uso do sistema PecSync, estruturados com base nos atores identificados, nos elementos do minimundo e nos fluxos funcionais priorizados para a solução. Cada caso de uso foi descrito de forma alinhada aos requisitos funcionais e às regras de negócio já estabelecidas, de modo a garantir rastreabilidade entre necessidade operacional, comportamento esperado do sistema e restrições de domínio.

#### UC01 — Identificar-se e acessar o sistema conforme perfil operacional

&ensp; Este caso de uso descreve o acesso inicial do usuário à aplicação. A identificação ocorre conforme o perfil operacional do usuário, permitindo que o sistema reconheça suas permissões e o direcione à interface correspondente. O fluxo contempla tanto o acesso de usuários com credenciais previamente definidas quanto o acesso do Capataz vinculado ao retiro sob sua responsabilidade.

**Ator principal:** Capataz, Supervisor, Gerente, Time de Infraestrutura  
**Atores secundários:** Não se aplica  

**RF relacionados:** RF001, RF002, RF003, RF020  
**RN relacionadas:** RN01, RN02, RN03, RN17  

**Pré-condições:**  
O sistema deve possuir usuários e perfis operacionais previamente definidos. No caso do Capataz, deve existir vínculo válido com um retiro.

**Fluxo principal:**  
1. O usuário acessa a aplicação.  
2. O usuário informa os dados de identificação exigidos para o seu perfil.  
3. O sistema valida os dados informados.  
4. O sistema identifica o perfil operacional do usuário.  
5. O sistema aplica as permissões correspondentes ao perfil.  
6. O sistema direciona o usuário para a interface compatível com seu papel operacional.

**Fluxos alternativos:**  
- Caso os dados de identificação sejam inválidos, o sistema impede o acesso e informa a falha.  
- Caso o Capataz tente acessar um retiro ao qual não esteja vinculado, o sistema bloqueia o acesso.  
- O usuário pode encerrar a sessão, retornando à tela inicial.

**Pós-condições:**  
O usuário passa a ter acesso apenas às funcionalidades autorizadas para seu perfil.

---

#### UC02 — Planejar e atribuir tarefas operacionais

&ensp; Este caso de uso descreve o planejamento das atividades de campo por Supervisor ou Gerente, incluindo criação, visualização e filtragem de tarefas operacionais vinculadas a retiros. O caso também contempla a consulta das tarefas atribuídas pelo Capataz no contexto de execução.

**Ator principal:** Supervisor, Gerente  
**Atores secundários:** Capataz  

**RF relacionados:** RF004, RF005, RF009, RF011  
**RN relacionadas:** RN04, RN05  

**Pré-condições:**  
O usuário deve estar identificado no sistema e possuir permissão para gestão de tarefas. Deve existir ao menos um retiro cadastrado.

**Fluxo principal:**  
1. O Supervisor ou Gerente acessa a área de tarefas.  
2. O usuário solicita a criação de uma nova tarefa operacional.  
3. O usuário informa título, descrição, data, recorrência, prioridade e retiro vinculado.  
4. O sistema valida o preenchimento dos campos obrigatórios.  
5. O sistema registra a tarefa.  
6. O sistema disponibiliza a tarefa para consulta nas interfaces autorizadas.  
7. O Capataz vinculado ao retiro pode visualizar as tarefas atribuídas ao seu contexto operacional.

**Fluxos alternativos:**  
- O Supervisor ou Gerente pode consultar a lista geral de tarefas cadastradas.  
- O Supervisor ou Gerente pode filtrar tarefas por retiro e/ou data.  
- Caso campos obrigatórios não sejam preenchidos, o sistema bloqueia o cadastro.

**Pós-condições:**  
A tarefa fica registrada e vinculada corretamente ao retiro, permanecendo disponível para acompanhamento e execução.

---

#### UC03 — Registrar movimentação zootécnica

&ensp; Este caso de uso descreve o registro, pelo Capataz, de eventos zootécnicos relacionados ao rebanho, contemplando nascimento, óbito e transferência. O objetivo é permitir que os dados sejam registrados na origem, com rastreabilidade e possibilidade de anexação de evidências, inclusive em contexto offline.

**Ator principal:** Capataz  
**Atores secundários:** Não se aplica  

**RF relacionados:** RF010, RF014, RF024  
**RN relacionadas:** RN06, RN08, RN13, RN14, RN15, RN16  

**Pré-condições:**  
O Capataz deve estar identificado no sistema e vinculado a um retiro válido.

**Fluxo principal:**  
1. O Capataz acessa a funcionalidade de registro zootécnico.  
2. O Capataz seleciona o tipo de registro: nascimento, óbito ou transferência.  
3. O Capataz informa os dados obrigatórios do evento.  
4. O sistema valida os dados preenchidos, incluindo data, quantidade e consistência do registro.  
5. O sistema registra a movimentação e a associa ao retiro e ao período de competência correspondente.  
6. O registro passa a compor o histórico disponível conforme as permissões de acesso e, quando sincronizado, alimenta os dados consolidados do rebanho.

**Fluxos alternativos:**  
- O Capataz pode anexar arquivos complementares como evidência do registro.  
- Em caso de óbito, o sistema exige pelo menos uma evidência válida para permitir o envio.  
- Em caso de transferência, o sistema rejeita registros em que origem e destino sejam o mesmo retiro.  
- Em ausência de conexão, o sistema armazena o registro localmente para sincronização posterior.  
- Em caso de conflito na sincronização, o sistema aplica a política de tratamento definida para o conflito.

**Pós-condições:**  
O registro fica armazenado no período de competência correspondente e, após persistência válida e eventual sincronização, torna-se disponível para consulta conforme o perfil do usuário.

---

#### UC04 — Consultar e gerenciar histórico de registros

&ensp; Este caso de uso descreve a consulta do histórico de registros zootécnicos e, quando permitido, a edição ou exclusão desses registros dentro do período de competência aberto. O caso de uso contempla a visão operacional do Capataz sobre seus próprios registros e a visão de acompanhamento e auditoria de Supervisores e Gerentes.

**Ator principal:** Capataz  
**Atores secundários:** Supervisor, Gerente  

**RF relacionados:** RF006, RF007, RF021  
**RN relacionadas:** RN07, RN19, RN20  

**Pré-condições:**  
O usuário deve estar identificado no sistema. Deve existir ao menos um registro previamente armazenado.

**Fluxo principal:**  
1. O usuário acessa a área de histórico de registros.  
2. O sistema apresenta os registros compatíveis com o perfil e o período de competência visível ao usuário.  
3. O usuário seleciona um registro para consulta.  
4. O sistema exibe os dados do registro e suas evidências associadas, quando houver.  
5. Se o usuário for o Capataz que originou o registro e o período de competência estiver aberto, ele pode solicitar edição ou exclusão do registro.  
6. O sistema valida a permissão e a condição do período de competência antes de aplicar a alteração.  
7. O sistema registra a atualização ou exclusão solicitada e atualiza o histórico exibido.

**Fluxos alternativos:**  
- Supervisores e Gerentes podem consultar registros de períodos anteriores em modo leitura para fins de acompanhamento e auditoria.  
- Caso o período de competência esteja fechado, o sistema bloqueia edição e exclusão.  
- Caso o registro não pertença ao Capataz identificado, o sistema bloqueia a alteração.  
- Caso não existam registros para o período consultado, o sistema informa ausência de resultados.

**Pós-condições:**  
O histórico de registros permanece consistente com as permissões do perfil, com o período de competência e com as alterações válidas realizadas.

---

#### UC05 — Consultar e exportar dados consolidados do rebanho

&ensp; Este caso de uso descreve a visualização dos dados consolidados do rebanho por Supervisor ou Gerente, permitindo análise gerencial por meio de filtros e exportação estruturada para uso externo.

**Ator principal:** Supervisor, Gerente  
**Atores secundários:** Não se aplica  

**RF relacionados:** RF008, RF012, RF013  
**RN relacionadas:** RN11, RN12  

**Pré-condições:**  
O usuário deve estar identificado no sistema e possuir permissão para consulta dos dados consolidados. Devem existir registros previamente sincronizados e consolidados no sistema.

**Fluxo principal:**  
1. O usuário acessa o painel de dados do rebanho.  
2. O sistema apresenta os dados consolidados disponíveis.  
3. O usuário aplica filtros por retiro, tipo de movimentação, categoria e período.  
4. O sistema valida o intervalo de datas informado.  
5. O sistema atualiza a visualização conforme os filtros aplicados.  
6. O usuário autorizado pode solicitar a exportação dos dados filtrados.

**Fluxos alternativos:**  
- Caso o intervalo de datas seja inválido, o sistema bloqueia a consulta filtrada e a exportação.  
- Caso não existam dados para os filtros aplicados, o sistema informa ausência de resultados.

**Pós-condições:**  
O usuário visualiza apenas dados consistentes com os filtros aplicados e, quando autorizado, pode obter a exportação correspondente.

---

#### UC06 — Abrir e acompanhar chamado de manutenção

&ensp; Este caso de uso descreve a abertura de chamados operacionais por usuários autorizados, bem como o acompanhamento posterior do andamento do atendimento. O objetivo é registrar demandas operacionais de forma estruturada e rastreável.

**Ator principal:** Capataz, Supervisor, Gerente, Time de Infraestrutura  
**Atores secundários:** Não se aplica  

**RF relacionados:** RF015, RF016  
**RN relacionadas:** RN09, RN18  

**Pré-condições:**  
O usuário deve estar identificado no sistema.

**Fluxo principal:**  
1. O usuário acessa a funcionalidade de abertura de chamado.  
2. O usuário informa título e descrição da demanda.  
3. O sistema valida os campos obrigatórios.  
4. O sistema registra o chamado.  
5. O usuário pode acompanhar posteriormente o andamento do chamado registrado.

**Fluxos alternativos:**  
- O usuário pode anexar arquivos complementares ao chamado.  
- Caso os campos obrigatórios não sejam preenchidos, o sistema bloqueia o envio.  
- Caso o anexo não esteja em formato aceito ou não esteja corretamente vinculado ao chamado, o sistema rejeita o anexo.

**Pós-condições:**  
O chamado fica registrado no sistema e disponível para tratamento pelo Time de Infraestrutura.

---

#### UC07 — Tratar chamado de manutenção

&ensp; Este caso de uso descreve o tratamento dos chamados pelo Time de Infraestrutura, contemplando consulta da fila de chamados, visualização dos detalhes, definição de prioridade e atualização de status ao longo do atendimento.

**Ator principal:** Time de Infraestrutura  
**Atores secundários:** Capataz, Supervisor, Gerente  

**RF relacionados:** RF017, RF018, RF019, RF022, RF023  
**RN relacionadas:** RN10  

**Pré-condições:**  
O usuário deve estar identificado com perfil do Time de Infraestrutura. Deve existir ao menos um chamado registrado.

**Fluxo principal:**  
1. O membro do Time de Infraestrutura acessa a lista de chamados.  
2. O sistema apresenta os chamados disponíveis para tratamento.  
3. O usuário seleciona um chamado para visualizar seus detalhes.  
4. O usuário analisa a demanda registrada.  
5. O usuário define o nível de prioridade do chamado.  
6. O usuário atualiza o status do chamado conforme o andamento do atendimento.  
7. O sistema registra as alterações realizadas e apresenta os chamados ordenados por prioridade.

**Fluxos alternativos:**  
- O solicitante pode consultar o status atualizado do chamado, sem permissão para alterá-lo.  
- Caso o usuário não pertença ao Time de Infraestrutura, o sistema bloqueia o acesso às funções de tratamento.

**Pós-condições:**  
O chamado permanece registrado com prioridade e status atualizados, preservando sua rastreabilidade de atendimento.

---

### Considerações finais

&ensp; Os casos de uso apresentados foram refinados ao longo do desenvolvimento, incorporando decisões arquiteturais consolidadas e informações obtidas nas validações com o parceiro. O conjunto resultante representa a especificação funcional que orientou a implementação e os testes do sistema.



### 3.2.3. Diagrama de Classes do Domínio 

&ensp; O Diagrama de Classes do Domínio tem como objetivo representar a estrutura conceitual do sistema PecSync, modelando os principais elementos da operação pecuária e suas relações. Utilizando a notação UML, o diagrama descreve as entidades do sistema, seus atributos, métodos e os relacionamentos entre elas, como associação, herança, agregação e composição, servindo como base para a modelagem do banco de dados e para a implementação do backend da aplicação.

<div align="center">
<p>Figura 15 – Diagrama de classes do domínio.</p>
<img src="../assets/documentação/computação/diagrama-de-classes-do-dominio.jpg" width="780">
<p>Fonte: Próprios autores (2026).</p>
</div>

&ensp; A classe central do sistema é Usuário, da qual derivam por herança as classes Supervisor, Capataz, Gerente e TécnicoInfraestrutura, cada uma com atributos e métodos específicos ao seu perfil. A classe NivelUsuario complementa essa hierarquia, definindo os níveis de acesso da aplicação.

&ensp; No âmbito operacional, a classe Retiro representa os setores da fazenda e se relaciona diretamente com Tarefa, RegistroZootecnico e Chamado. Os registros zootécnicos utilizam subclasses especializadas, RegistroNascimento, RegistroObito e RegistroTransferencia, para representar cada tipo de evento do rebanho. Os chamados de manutenção são atendidos por técnicos que podem possuir especialidades específicas, representadas pela classe Especialidade. Por fim, a classe Anexo permite o armazenamento de arquivos vinculados tanto a registros zootécnicos quanto a chamados, completando a estrutura do sistema.


#### 3.2.3.1. Diagrama de Classes Arquitetural

&ensp;A implementação de uma arquitetura em camadas exige não apenas a definição conceitual das responsabilidades do sistema, mas também a explicitação dos componentes técnicos responsáveis por operacionalizar essa organização no backend da aplicação. Nesse contexto, o Diagrama de Classes Arquitetural tem como objetivo representar a estrutura técnica da PecSync, evidenciando os principais componentes do backend, suas dependências arquiteturais e a forma como tais elementos se articulam para sustentar os fluxos operacionais da solução, favorecendo a compreensão estrutural da coordenação entre componentes e da organização técnica proposta para a aplicação.

&ensp;Diferentemente do Diagrama de Classes do Domínio, cujo foco está na representação conceitual das entidades e relações do sistema, o presente diagrama enfatiza responsabilidades técnicas, coordenação entre componentes internos e organização arquitetural da aplicação. Dessa forma, esta subseção complementa a [Seção 3.2.1 — Arquitetura em Camadas](#arquitetura-camadas), traduzindo a organização previamente descrita em uma representação técnica dos componentes centrais do padrão `Controller–Service–Repository` e explicitando como Controllers, Services, Repositories, Models e mecanismos de persistência se relacionam para sustentar os fluxos operacionais da solução.

<div align="center">
  <sup>Figura 16 – Diagrama de Classes Arquitetural.</sup>
  <br><br>
  <img src="../assets/documentação/computação/diagrama-de-classes-arquitetural.png" width="100%" alt="Diagrama de Classes Arquitetural da PecSync">
  <br>
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

&ensp;Caso a visualização da figura esteja comprometida, acesse a versão em alta resolução pelo link: [Visualizar Diagrama de Classes Arquitetural](https://canva.link/ca2hnhqm377drz4).


&ensp;O diagrama evidencia como os principais fluxos operacionais da PecSync são materializados em componentes técnicos organizados segundo dependências arquiteturais explícitas. Nesse contexto, módulos relacionados a registros zootécnicos, tarefas e chamados operacionais são representados por agrupamentos de classes especializadas, permitindo observar como responsabilidades permanecem distribuídas e coordenadas ao longo do backend.

&ensp;Além da organização hierárquica entre componentes, o diagrama também explicita o papel transversal desempenhado pelos `Models`, utilizados para estruturar semanticamente as informações compartilhadas entre diferentes módulos da aplicação. Assim, entidades do domínio são mobilizadas pelos componentes arquiteturais sem serem representadas como uma etapa linear do fluxo de processamento.


##### Rastreabilidade Arquitetural com RF, RN e RNF

&ensp;Além da representação estrutural dos componentes do backend, o diagrama também favorece a rastreabilidade entre arquitetura e escopo funcional da aplicação. Nesse sentido, agrupamentos arquiteturais podem ser relacionados a requisitos funcionais (RF), regras de negócio (RN) e requisitos não funcionais (RNF), evidenciando como funcionalidades, restrições operacionais e atributos de qualidade são sustentados pelos componentes técnicos da solução.

<div align="center">
  <sup>Quadro 29 – Rastreabilidade entre módulos arquiteturais, RFs, RNs e RNFs.</sup>
</div>

| Módulo arquitetural | Componentes representados | RFs relacionados | RNs relacionadas | RNFs relacionados |
|---|---|---|---|---|
| Registros zootécnicos | `RegistrosController`, `RegistrosService`, `RegistrosRepository`, `RegistroZootecnico`, `Nascimento`, `Obito`, `Transferencia` | RF006, RF007, RF010, RF014, RF024 | RN06, RN07, RN08, RN13, RN14, RN15, RN16, RN19, RN20 | RNF003, RNF005, RNF006, RNF007 |
| Tarefas | `TarefasController`, `TarefasService`, `TarefasRepository`, `Tarefa`, `CriarTarefaPayload`, `AtualizarTarefaPayload` | RF004, RF005, RF009, RF011 | RN02, RN04, RN05 | RNF001, RNF002, RNF006, RNF007 |
| Chamados | `ChamadosController`, `ChamadosService`, `ChamadosRepository`, `Chamado`, `Anexo`, `ChamadoPayload` | RF015, RF016, RF017, RF018, RF019, RF022, RF023 | RN09, RN10, RN18 | RNF001, RNF002, RNF006, RNF007 |
| Autenticação | `AutenticacaoController`, `AutenticacaoService`, `UsuarioRepository` | RF001, RF002, RF003 | RN01, RN02, RN03, RN17 | RNF006 |
| Persistência e infraestrutura | `DatabaseConnection`, repositórios e tabelas associadas | RFs dependentes de leitura, escrita e consulta | RNs associadas aos fluxos persistidos | RNF002, RNF003, RNF005 |

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

##### Critérios de Modelagem Arquitetural

&ensp;A modelagem priorizou classes necessárias para compreensão da estrutura técnica da aplicação, evitando reproduzir integralmente o Diagrama de Classes do Domínio apresentado anteriormente. Em razão disso, o foco recai sobre componentes responsáveis por operacionalizar a arquitetura, como Controllers, Services, Repositories, Models e mecanismos de persistência, em detrimento de relações conceituais próprias da modelagem do domínio.

&ensp;Também se optou por restringir o detalhamento a atributos, métodos e dependências considerados relevantes para leitura arquitetural, evitando excesso de abstrações auxiliares, DTOs secundários e cardinalidades próprias da modelagem conceitual. Dessa forma, o diagrama prioriza legibilidade, clareza estrutural e rastreabilidade entre arquitetura documentada e a implementação técnica da solução.

&ensp;Em síntese, o Diagrama de Classes Arquitetural consolida uma representação técnica da arquitetura proposta para a PecSync, tornando explícitas dependências entre componentes centrais do backend e reforçando a coerência entre organização arquitetural, requisitos definidos e implementação da solução.

### 3.2.4. Diagrama de Sequência UML 

&ensp; O diagrama de sequência é um dos artefatos fundamentais da linguagem UML (Unified Modeling Language), utilizada para a modelagem de sistemas sob diferentes perspectivas. Conforme a classificação de Raul Sidnei Wazlawick<sup>26</sup> em sua obra "Análise e Design Orientados a Objetos para Sistemas de Informação", a UML divide-se em três classes principais: os diagramas estruturais, que definem os componentes e estruturas físicas; os diagramas comportamentais, que enfatizam o que deve acontecer no sistema; e os diagramas de interação, um subconjunto dos comportamentais que descreve o fluxo de controle e a troca de mensagens entre componentes.

&ensp; Nesse contexto, o diagrama de sequência pertence à classe de interação, possuindo um caráter dinâmico com foco na ordem temporal das mensagens trocadas entre os objetos e as camadas do sistema. O artefato utiliza a notação oficial da UML, representando chamadas síncronas por setas preenchidas, chamadas assíncronas por setas abertas e respostas de controle por linhas tracejadas, garantindo clareza quanto à latência e ao fluxo de execução. Estes diagramas foram elaborados em total harmonia com os casos de uso (UC), requisitos funcionais (RF), requisitos não funcionais (RNF) e regras de negócio (RN) definidos anteriormente, detalhando a comunicação entre o ator, a interface (UI), as controladoras, os serviços, os repositórios e o banco de dados. Nesta seção, apresentam-se três escopos baseados nos processos críticos: o Registro zootécnico (UC03), focado no fluxo offline e sincronização; a Consulta e exportação de dados (UC05), que ilustra a filtragem no dashboard; e a Abertura de chamados (UC06), que descreve o registro síncrono para o suporte.

#### 3.2.4.1. Diagrama de Sequência UML: Registro Zootécnico 

<div align="center">
<p>Figura 17 – Diagrama de Sequência 01 sobre registro zootécnico. </p>
<img src="../assets/documentação/computação/diagramaS01.png" width="780">
<p>Fonte: Próprios autores (2026).</p>
</div>

&ensp; Para uma análise detalhada e em alta resolução deste fluxo, acesse o link: [Visualizar Diagrama 01](https://drive.google.com/file/d/1SfHtzWzxYJCGGMncU9zgCGin1XOuA_ty/view?usp=drive_link)

&ensp; Este diagrama detalha o processo de registro de movimentação de rebanho sob uma arquitetura em camadas, abrangendo desde a ação em campo até a persistência final no servidor por meio de duas fases. Na Fase 1 (Registro Local), o fluxo inicia-se com o ator Capataz preenchendo os dados na Mobile UI (RF010). Antes da gravação, o sistema executa validações locais de integridade (RN13, RN14 e RN15). Dependendo do tipo de registro, aplicam-se regras específicas via blocos condicionais: para óbitos, a validação de anexos (RN06, RF014); para transferências, a RN08 impede que o retiro de origem seja igual ao destino. Por fim, os dados são persistidos no armazenamento local do navegador, com o estado de "Pendente", garantindo a confiabilidade em áreas sem conectividade (RNF005).

&ensp; Já na Fase 2 (Sincronização Online), o fluxo é disparado de forma autônoma pelo Sincronizador ao detectar conexão (RNF003). Inicia-se a comunicação assíncrona com o RegistrosController, onde a lógica de negócio centralizada é processada no RegistrosService através do padrão Repository. A persistência final ocorre no Banco de Dados central e, em caso de sucesso, o sistema retorna um status HTTP 201 Created, permitindo que o Sincronizador atualize o status para "Sincronizado" (RF024). O fluxo também trata exceções de concorrência (RN16) através de um bloco alternativo, priorizando a consistência global e retornando HTTP 409 Conflict em caso de duplicidade detectada.

#### 3.2.4.2. Diagrama de Sequência UML: Consulta e Exportação de Dados


<div align="center">
<p>Figura 18 – Diagrama de Sequência 02 sobre consulta e exportação de dados.</p>
<img src="../assets/documentação/computação/diagramaS02.png" width="780">
<p>Fonte: Próprios autores (2026).</p>
</div>

&ensp; Para uma análise detalhada e em alta resolução deste fluxo, acesse o link: [Visualizar Diagrama 02](https://drive.google.com/file/d/1b-MSpsMyh1wkkSxVPQdIVZtvYvDXyqmp/view?usp=drive_link)

&ensp; Este diagrama detalha o fluxo de consulta ao dashboard e a exportação de dados (UC05), assegurando que a recuperação de informações respeite filtros temporais e permissões de acesso com feedback imediato. Na Consulta de Dados (RF012, RF013), o Supervisor ou Gerente define filtros de retiro e período na Dashboard UI, atingindo o RegistrosController e o RegistrosService. Após a validação do intervalo de datas (RN12), o RegistrosRepository executa uma query otimizada no banco central, respeitando o desempenho de resposta inferior a 500ms (RNF002).

&ensp; No caso da Exportação de Dados (RF008), o fluxo utiliza um bloco alternativo para validar a permissão do perfil (RN11). Caso autorizado, o RegistrosService recupera o dataset integral e o converte em um objeto binário para download direto (Planilha), garantindo que a exportação seja idêntica à visualização consolidada (RNF003). Se houver falha na validação de data ou permissão, o sistema retorna erros HTTP 400 ou 403, mantendo a integridade e segurança (RNF006).

#### 3.2.4.3. Diagrama de Sequência UML: Abertura de Chamado 

<div align="center">
<p>Figura 19 – Diagrama de Sequência 03 sobre Abertura de Chamado.</p>
<img src="../assets/documentação/computação/diagramaS03.png" width="780">
<p>Fonte: Próprios autores (2026).</p>
</div>


&ensp; Para uma análise detalhada e em alta resolução deste fluxo, acesse o link: [Visualizar Diagrama 03](https://drive.google.com/file/d/1oRGvUmD9CllRJRf_Exb0G_gzfU6cL77q/view?usp=drive_link)

&ensp; Este diagrama descreve o ciclo de vida dos chamados operacionais (UC06) e as interações síncronas para geração de protocolos rastreáveis. No Registro de Chamado (RF015, RF016), o processo começa na Chamados UI com a inserção de título, descrição e anexos (RN09, RN18). A requisição passa pelo ChamadosController para validação de sessão (RNF006) e segue para o ChamadosService, sendo persistida via ChamadosRepository no banco central dentro do tempo de escrita definido na RNF002. Após a confirmação e geração do protocolo, o sistema exibe a confirmação ao usuário.

&ensp; Para o Acompanhamento de Chamado (RNF001), o usuário solicita o histórico através da interface, disparando um GET ao controlador. O sistema recupera os registros vinculados ao ID do usuário no banco de dados, garantindo transparência através da separação entre camadas de controle, serviço e repositório. O processo encerra-se com a exibição do status e detalhes do chamado, em conformidade com o requisito de portabilidade RNF008.


#### 3.2.4.4. Tabela de rastreabilidade RF → RNF → Diagrama

&ensp; A fim de consolidar a convergência entre as funcionalidades descritas e os parâmetros técnicos de qualidade, apresenta-se a seguir a tabela de rastreabilidade. Este mapeamento é fundamental para validar se cada processo modelado nos diagramas de sequência atende não apenas aos objetivos do negócio (RF), mas também aos critérios rigorosos de arquitetura, segurança e performance (RNF). A estrutura abaixo detalha a justificativa técnica para cada fluxo, evidenciando como os componentes do sistema se comportam para garantir a integridade dos dados e a experiência do usuário conforme as normas estabelecidas anteriormente.

<div align="center">
  <sup>Quadro 30 – Tabela de rastreabilidade RF → RNF → Diagrama </sup>
</div>

| Diagrama | RF relacionados | RNFs relacionados | Justificativa |
|---|---|---|---|
|Diagrama de sequência 01 - Registro de Rebanho|RF010, RF014, RF024| RNF003, RNF004, RNF005, RNF006, RNF007, RNF008. | Garante que o Capataz consiga registrar dados sem internet (RNF005) através de uma interface simples (RNF004). A arquitetura assegura que, ao sincronizar, os dados permaneçam íntegros (RNF003) e que as validações de negócio fiquem protegidas na camada de serviço (RNF007). | 
|Diagrama de sequência 02  - Gerente consulta dados consolidados|RF008, RF012, RF013.|RNF001, RNF002, RNF003, RNF006, RNF008. | Foca na rapidez de resposta (RNF002) para grandes volumes de dados e na segurança (RNF006), garantindo que apenas perfis autorizados exportem relatórios. Assegura que o arquivo exportado seja idêntico ao que é visto (RNF003), eliminando a necessidade de controles manuais (RNF001). |
|Diagrama de sequência 03  - Abrir e acompanhar chamado de manutenção |RF015, RF016, RF017, RF018 |RNF001, RNF002, RNF006, RNF007. |Garante que todo problema gere um protocolo oficial no sistema (RNF001), evitando comunicações informais perdidas. Utiliza a segurança (RNF006) para validar o autor do chamado e uma arquitetura organizada (RNF007) para que o histórico de suporte seja facilmente mantido e consultado. |

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

#### 3.2.4.5. Conclusão técnica sobre diagramas de sequência 

&ensp; Em suma, a modelagem dos fluxos de sequência consolida a visão técnica necessária para suportar as operações críticas do sistema, como o manejo zootécnico, a consulta e exportação de dados consolidados e a gestão de chamados. A integração explícita entre as Regras de Negócio (RN) e os Requisitos Não Funcionais (RNF) nos diagramas garante que o sistema final será resiliente a falhas de conectividade e seguro quanto ao acesso aos dados. Portanto, estes artefatos servem como o elo final de rastreabilidade, assegurando que cada interação do usuário resulte em um processo computacional lógico, otimizado e totalmente alinhado aos objetivos estratégicos do projeto.

### 3.2.5. Padrões de Projeto Aplicados

&ensp; Durante o desenvolvimento do backend da aplicação, alguns padrões de projeto foram adotados para solucionar problemas reais identificados na organização e evolução do sistema. A utilização desses padrões não ocorreu apenas como aplicação teórica, mas surgiu da necessidade de melhorar a separação de responsabilidades, reduzir o acoplamento entre componentes e facilitar a manutenção do código.

&ensp; A arquitetura do projeto foi estruturada em camadas, separando controllers, services, repositories e models. Essa divisão permitiu que cada parte da aplicação assumisse responsabilidades específicas, promovendo maior modularização, legibilidade e reutilização do código.

&ensp; Nos endpoints de autenticação e de registros zootécnicos, foram identificados e aplicados os seguintes padrões de projeto:

&ensp; - Repository Pattern;

&ensp; - Singleton Pattern.

&ensp; - Service Layer.

&ensp;O backend também foi desenvolvido utilizando os princípios SOLID, que são boas práticas da programação orientada a objetos utilizadas para tornar o sistema mais organizado, flexível e fácil de manter. Sendo eles divididos em cinco conceitos:

<div align="center">
  <sup>Quadro 31 – Quadro dos princípios SOLID descritos. </sup>
</div>

| Conceitos | Descrição | 
|---|---|
|S (Single Responsibility Principle)| Cada classe deve possuir apenas uma responsabilidade.|
| O (Open/Closed Principle)| O sistema deve permitir extensões sem precisar modificar o código já existente.|
|L (Liskov Substitution Principle)| Subclasses devem poder substituir suas classes base sem causar problemas no sistema.|
|I (Interface Segregation Principle)| As interfaces devem ser específicas, evitando dependências desnecessárias.|
|D (Dependency Inversion Principle)| As classes devem depender de abstrações e não diretamente de implementações concretas.|

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div> 

#### 3.2.5.1 Repository Pattern

&ensp; O Repository Pattern é um padrão arquitetural utilizado para abstrair e centralizar o acesso aos dados da aplicação. Contribui para o isolamento entre a camada de acesso a dados (DAL) e a camada de regras de negócio da aplicação, promovendo uma separação lógica entre responsabilidades. Esse padrão é amplamente utilizado em aplicações backend devido à necessidade de desacoplar a persistência de dados das demais camadas do sistema.

&ensp; Durante o desenvolvimento dos endpoints de autenticação e registros zootécnicos, surgiu a necessidade de separar as operações de persistência das regras de negócio da aplicação. Sem essa separação, controllers e services precisariam acessar diretamente o banco utilizando consultas ao banco de dados PostgreSQL e operações de persistência distribuídas pela aplicação, o que poderia gerar problemas como alto acoplamento entre camadas, mistura entre lógica de negócio e persistência, dificuldade de manutenção, repetição de código e maior complexidade para testes. Além disso, qualquer alteração na estrutura de acesso ao banco exigiria modificações em diversas partes do sistema.

&ensp; O Repository Pattern foi utilizado no projeto para centralizar toda a comunicação com o banco de dados em arquivos específicos da camada repositories. Os repositories encapsulam operações de criação, busca, atualização e remoção de dados utilizando consultas ao banco de dados PostgreSQL. Dessa forma, a camada service concentra as validações e regras de negócio da aplicação, enquanto os repositories assumem exclusivamente as responsabilidades relacionadas à persistência dos dados. Vale destacar que o método criarRegistro utiliza uma transação SQL (`BEGIN` / `COMMIT` / `ROLLBACK`) para garantir que o `INSERT` na tabela base e o `INSERT` na tabela de detalhe específico sejam atômicos, ou os dois persistem com sucesso, ou nenhum é salvo em caso de erro.

&ensp; Abaixo há uma demonstração da aplicação diretamente no projeto por meio do trecho do arquivo `registros.repository.ts` .

``` ts

import { pool } from '../database/connection.js';
import {
  AtualizarRegistroPayload,
  CriarRegistroPayload,
  Nascimento,
  Obito,
  RegistroCompleto,
  RegistroZootecnico,
  Transferencia,
} from '../models/registro.model.js';

export class RegistrosRepository {
  // Cria o registro base e o detalhe específico dentro de uma transação
  async criarRegistro(payload: CriarRegistroPayload): Promise<RegistroCompleto> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');

      // 1. Monta o INSERT base de forma dinâmica para omitir colunas opcionais
      //    que possuem DEFAULT no banco (ex: data_registro, sincronizado)
      const colunas: string[] = ['retiro_id', 'capataz_id', 'tipo', 'quantidade'];
      const valores: unknown[] = [
        payload.retiro_id,
        payload.capataz_id,
        payload.tipo,
        payload.quantidade,
      ];

      if (payload.data_registro !== undefined) {
        colunas.push('data_registro');
        valores.push(payload.data_registro);
      }
      if (payload.observacoes !== undefined) {
        colunas.push('observacoes');
        valores.push(payload.observacoes);
      }
      if (payload.sincronizado !== undefined) {
        colunas.push('sincronizado');
        valores.push(payload.sincronizado);
      }

      const placeholders = valores.map((_, i) => `$${i + 1}`).join(', ');

      const baseResult = await client.query<RegistroZootecnico>(
        `INSERT INTO registros_zootecnicos (${colunas.join(', ')})
         VALUES (${placeholders})
         RETURNING *;`,
        valores,
      );
      const registro = baseResult.rows[0];

      // 2. Insere o detalhe específico do tipo
      let detalhe: Nascimento | Obito | Transferencia;
      // lógica de inserção conforme payload.tipo (nascimento | obito | transferencia)

      await client.query('COMMIT');
      return { registro, detalhe };
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }
}
```


&ensp; Já no trecho do arquivo `registros.service.ts` demonstra o uso do repository.

``` ts
export class RegistrosService {
  constructor(private readonly repository: RegistrosRepository) {}

  async criarRegistroZootecnico(payload: CriarRegistroPayload): Promise<RegistroCompleto> {
    // RN14: quantidade deve ser maior que zero
    if (payload.quantidade <= 0) {
      throw new Error('A quantidade deve ser maior que zero.');
    }

    // RN15: data_registro não pode ser no futuro
    if (payload.data_registro !== undefined) {
      const dataRegistro = new Date(payload.data_registro);
      if (dataRegistro > new Date()) {
        throw new Error('A data de registro não pode ser no futuro.');
      }
    }

    // RN06: óbito exige anexo de evidência obrigatório
    if (payload.tipo === 'obito' && !payload.observacao.trim()) {
      throw new Error('O campo observação é obrigatório para registros de óbito.');
    }

    return this.repository.criarRegistro(payload);
  }
}

```

&ensp; Nesse caso, a camada service concentra as validações e regras de negócio, enquanto o repository permanece responsável apenas pela persistência dos dados. A utilização do Repository Pattern trouxe como principais benefícios a separação clara entre persistência e regras de negócio, a redução do acoplamento entre camadas e a maior facilidade para testes e manutenção.

&ensp; Dessa forma, o Repository Pattern contribuiu para tornar o backend mais modular, desacoplado e alinhado às boas práticas de arquitetura de software. Por fim, observa-se a relação entre o Repository Pattern e alguns princípios SOLID utilizados no projeto.

<div align="center">
  <sup>Quadro 32 – Quadro dos princípios SOLID relacionados com o Repository Pattern. </sup>
</div>

| Conceitos | Descrição | 
|---|---|
|S — Single Responsibility Principle| Cada repository possui apenas uma responsabilidade: realizar operações relacionadas à persistência de dados.|
|O — Open/Closed Principle |Novas operações de persistência podem ser adicionadas sem a necessidade de modificar as regras principais da aplicação.| 
|D — Dependency Inversion Principle| O RegistrosService e o AutenticacaoService não instanciam seus repositórios internamente. Eles recebem as instâncias via construtor, conforme definido no app.ts, dependendo de uma abstração injetada e não de uma implementação concreta de banco de dados.|

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

#### 3.2.5.2 Singleton Pattern

O Singleton Pattern pertence à categoria de padrões criacionais e tem como principal objetivo garantir que uma classe possua apenas uma única instância durante a execução da aplicação, além de disponibilizar um ponto de acesso global para essa instância.

No backend desenvolvido, a aplicação utiliza conexões compartilhadas com o banco de dados PostgreSQL e módulos reutilizados entre diferentes partes do sistema. Sem um controle adequado dessas instâncias, poderiam ocorrer problemas como criação desnecessária de conexões, consumo excessivo de memória, repetição de configurações e dificuldade no gerenciamento de recursos compartilhados. Desse modo, o Singleton Pattern foi aplicado para garantir que o pool de conexão com o banco PostgreSQL fosse reutilizado por toda a aplicação.

A aplicação desse padrão pode ser observada no módulo responsável pela configuração do banco PostgreSQL, no qual um único pool de conexão PostgreSQL é criado e exportado para reutilização em repositories, services e controllers.

``` ts
import pg from 'pg';
import 'dotenv/config';

const { Pool } = pg;

const connectionString = process.env.NODE_ENV === 'test'
  ? process.env.DATABASE_URL_TEST
  : process.env.DATABASE_URL;

export const pool = new Pool({
  connectionString,
});
```

Dessa forma, todos os módulos da aplicação utilizam o mesmo pool de conexão PostgreSQL. Os principais benefícios observados foram o compartilhamento eficiente da conexão com o banco, a centralização das configurações do PostgreSQL e a prevenção de instâncias desnecessárias durante a execução do sistema.

<div align="center"> <sup>Quadro 33 – Quadro dos princípios SOLID relacionados com o Singleton Pattern.</sup> </div>

| Conceitos | Descrição | 
|---|---|
|S — Single Responsibility Principle |	O módulo responsável pela conexão possui apenas a responsabilidade de gerenciar o pool de conexão PostgreSQL compartilhado.|
|D — Dependency Inversion Principle	| Os módulos da aplicação importam o pool exportado por connection.ts sem conhecer os detalhes de sua criação. Nenhum módulo chama `new Pool()` diretamente, todos dependem da abstração disponibilizada pelo módulo de conexão.|

#### 3.2.5.3 Service Layer

&ensp; O Service Layer é um padrão arquitetural responsável por centralizar as regras de negócio da aplicação. Ele encapsula as regras de negócio e fornece uma interface para que diferentes partes do sistema possam interagir de forma organizada e eficiente. 

&ensp; Desse modo, o principal problema que motivou a utilização desse padrão foi a necessidade de que os controllers da aplicação lidassem apenas com requisições e respostas HTTP. Entretanto, as regras de negócio relacionadas aos registros zootécnicos estavam aumentando de complexidade. Entre essas regras estavam a validação de quantidade, a verificação de datas futuras, as regras específicas para óbito e a validação de transferências. Caso essas validações fossem implementadas diretamente nos controllers, haveria controllers muito extensos, uma dificuldade de manutenção, além da repetição de lógica e baixa reutilização.

&ensp; Para resolver esse problema, a camada services foi utilizada para centralizar todas as regras de negócio da aplicação. Dessa forma, os controllers recebem e retornam requisições, os services processam as regras de negócio e os repositories manipulam a persistência dos dados. Um exemplo da aplicação desse padrão pode ser observado no trecho do arquivo `registros.service.ts`.

``` ts
// RN15: data_registro não pode ser no futuro
    if (payload.data_registro !== undefined) {
      const dataRegistro = new Date(payload.data_registro);
      if (isNaN(dataRegistro.getTime())) {
        throw new Error('O formato de data_registro é inválido.');
      }
      if (dataRegistro > new Date()) {
        throw new Error('A data de registro não pode ser no futuro.');
      }
    }
```

&ensp; Trecho do controller delegando a regra ao service:

``` ts
export class RegistrosController {
  constructor(private readonly service: RegistrosService) {}

  criarRegistroController = async (
    request: FastifyRequest<{ Body: CriarRegistroPayload }>,
    reply: FastifyReply,
  ): Promise<void> => {
    try {
      const resultado = await this.service.criarRegistroZootecnico(request.body);
      reply.status(201).send({
        mensagem: 'Registro zootécnico criado com sucesso.',
        dados: resultado,
      });
    } catch (error) {
      const mensagem = error instanceof Error ? error.message : 'Erro ao criar registro.';
      reply.status(400).send({ erro: mensagem });
    }
  };


```

&ensp; Os principais benefícios observados foram a centralização das regras de negócio, a simplificação dos controllers e a maior facilidade de manutenção e reutilização da lógica da aplicação. Além disso abaixo a relação explicita dos principios SOLID com o Service Layer:


<div align="center">
  <sup>Quadro 34 – Quadro dos princípios SOLID relacionados com o Service Layer. </sup>
</div>

| Conceitos | Descrição | 
|---|---|
|S — Single Responsibility Principle| Cada camada possui responsabilidade específica.|
|O — Open/Closed Principle| Novas regras de negócio podem ser adicionadas na camada de service sem alterar os controllers.|
|D — Dependency Inversion Principle| O RegistrosController e o AutenticacaoController recebem seus respectivos services via construtor e nunca os instanciam internamente. A composição ocorre no app.ts, que atua como Composition Root da aplicação.|

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>


#### 3.2.5.4 Impacto dos padrões na testabilidade

&ensp; A adoção dos padrões arquiteturais e dos princípios SOLID não visou apenas a organização estrutural, mas foi o fator determinante para viabilizar a testabilidade do backend. A separação clara em camadas permitiu a implementação de uma suíte de testes automatizados de integração e de ponta a ponta (E2E) utilizando o framework Jest e a biblioteca Supertest. A viabilidade e a eficiência destas rotinas estão diretamente ligadas aos padrões aplicados:

&ensp; - Service Layer: Centraliza as regras de negócio, permitindo que o Supertest simule requisições HTTP completas através das rotas da API. Isso possibilita validar o disparo correto de erros relacionais e operacionais em memória, antes que dados inválidos cheguem à persistência.

&ensp; - Repository Pattern: O desacoplamento da persistência facilitou o controle do estado do banco de dados. Através do gancho beforeEach, o sistema executa o truncamento controlado de tabelas SQL e insere dados de suporte em segundos, garantindo o isolamento absoluto de cada teste.

&ensp; - Singleton Pattern: A instância única e global do pool de conexões com o PostgreSQL permitiu isolar o ambiente produtivo. Avaliando a variável `NODE_ENV`, a aplicação redireciona automaticamente as operações para o banco de dados de testes (`DATABASE_URL_TEST`), blindando os dados reais.

&ensp; O trecho abaixo do arquivo registros.spec.ts ilustra a inicialização em memória do Fastify e a rotina cíclica de limpeza controlada da persistência:

```ts
import { buildApp } from '../../app.js';
import { pool } from '../../database/connection.js';

let app: ReturnType<typeof buildApp>;

describe('Endpoints de registros zootécnicos (/api/registros)', () => {
  beforeAll(async () => {
    app = buildApp();
    await app.ready();
  });

  beforeEach(async () => {
    await pool.query(`
      TRUNCATE TABLE transferencias, obitos, nascimentos, registros_zootecnicos, usuarios, retiros
      RESTART IDENTITY CASCADE;
    `);
  });

  afterAll(async () => {
    await pool.end(); // Encerra o pool Singleton de forma segura
  });
});
```

&ensp; Esta arquitetura confere alta previsibilidade ao ciclo de vida do software, assegurando que manutenções ou refatorações futuras nos serviços e repositórios possam ocorrer com total confiança, sem o risco de introduzir regressões no comportamento do sistema.

<div align="center">
  <sup>Quadro 35 – Resumo dos padrões de projeto utilizados no backend.</sup>
</div>

| Padrão | Categoria | Princípios SOLID relacionados | Aplicação no projeto | Impacto nos testes| 
|---|---|---|---|---|
|Repository Pattern| Arquitetural| S, O, D| Centraliza as operações SQL na camada de persistência.| Permite o truncamento rápido de tabelas (`TRUNCATE`) no `beforeEach` para isolar os cenários de teste.|
|Singleton Pattern| Criacional|S, D| Compartilha uma instância única do pool do PostgreSQL.| Permite alternar de forma transparente para o banco de testes (`DATABASE_URL_TEST`) via variáveis de ambiente.|
|Service Layer| Arquitetural| S, O, D| Concentra e isola as regras de negócio do sistema.| Facilita testes de integração via Supertest, validando o bloqueio de requisições inválidas por códigos HTTP (400, 401).|

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

#### 3.2.5.5 Alinhamento com as diretrizes do SWEBOK

&ensp; A aplicação dos padrões arquiteturais no backend também se relaciona com as diretrizes do Guide to the Software Engineering Body of Knowledge (SWEBOK), publicado pelo IEEE. Esse guia reúne boas práticas da engenharia de software e reforça a importância de decisões que favoreçam organização, manutenção e qualidade do sistema.<sup>[24](#ref24)</sup>

&ensp; Na área de Software Design, o SWEBOK destaca princípios como separação de responsabilidades, baixo acoplamento e alta coesão. Esses princípios foram aplicados no projeto por meio da arquitetura em camadas e dos padrões Repository Pattern, Singleton Pattern e Service Layer. Dessa forma, cada parte da aplicação passou a ter uma responsabilidade específica, tornando o backend mais modular e mais fácil de compreender.

&ensp; Na área de Software Construction, o alinhamento ocorre pela utilização de padrões consolidados, pela organização modular do código e pela aplicação dos princípios SOLID. Essas escolhas contribuíram para reduzir repetição de lógica, facilitar alterações futuras e manter uma estrutura mais consistente durante a implementação.

&ensp; Já na área de Software Testing, o SWEBOK reforça a importância da testabilidade como parte da qualidade do software. No projeto, a separação entre controllers, services, repositories e models facilitou a criação da suíte de testes automatizados com Jest e Supertest. Além disso, o controle centralizado do pool de conexões permitiu isolar o ambiente de testes, garantindo maior previsibilidade na validação dos comportamentos da aplicação.

&ensp; Dessa forma, os padrões adotados não contribuíram apenas para atender aos requisitos funcionais do sistema, mas também para aproximar o backend de práticas reconhecidas de engenharia de software, principalmente em relação à organização, manutenção e testabilidade.

## 3.3. Wireframes

&ensp; Esta seção apresenta os wireframes-base da PecSync, elaborados com foco na representação do fluxo central da aplicação nas versões desktop e mobile. Nesta etapa, o detalhamento concentrou-se principalmente no desenvolvimento das páginas centrais que estruturam e orientam a navegação da aplicação, por serem responsáveis por organizar as interações essenciais do sistema e dar suporte aos fluxos mais relevantes de uso.

&ensp; Os wireframes desempenham a função de esqueleto estrutural da aplicação, permitindo visualizar a organização das telas, dos elementos de navegação e das interações essenciais previstas para o uso da plataforma. Sua construção foi orientada pelo alinhamento entre os requisitos funcionais definidos, as user stories levantadas e os casos de uso mapeados, de modo a assegurar coerência entre as necessidades identificadas no projeto, a estrutura inicial proposta para a solução e os princípios de experiência do usuário considerados para garantir clareza, usabilidade e fluidez na interação com a aplicação.

&ensp; Para melhor visualização dos wireframes e dos fluxos modelados, recomenda-se acessar o projeto desenvolvido no Figma pelo seguinte link: [Wireframes PecSync no Figma](https://www.figma.com/design/9oc5flUYsCe0ccbpbMiw0x/PecSync?node-id=58-6768&t=0OrOhCurhL9tsJNT-1).


### 3.3.1. Interface Mobile 

&ensp; Os wireframes mobile foram modelados em baixa fidelidade para representar os principais fluxos operacionais do usuário na PecSync, desde o acesso inicial até a navegação pelas telas centrais e o registro de informações em campo.


#### 3.3.1.1. Interface de Acesso Mobile

<div align="center">
  <sup>Figura 20 – Wireframe da interface de acesso mobile.</sup>
  <br><br>
  <img src="../assets/documentação/design/wireframes/mobile_acesso_wireframe.png" width="85%" alt="Wireframe da interface de acesso mobile">
  <br>
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

&ensp; O wireframe da interface de acesso mobile representa a entrada inicial na PecSync, com seleção do tipo de acesso e identificação do usuário operacional. Para o Capataz, o acesso ocorre pelo retiro vinculado, sem exigência de senha; para o Time de Infraestrutura, o acesso deve respeitar as credenciais previamente definidas. Essa decisão se relaciona aos RF001, RF002 e RF003, pois direciona o usuário para a interface correspondente ao seu perfil e ao contexto operacional permitido. No segundo wireframe da figura, ao selecionar o acesso do Time de Infraestrutura, o usuário é direcionado para a área específica desse perfil, cujo fluxo central é detalhado na seção 3.3.1.4.

&ensp; A modelagem considera o perfil do Capataz descrito nas personas, com uso em campo, necessidade de agilidade e possível baixo letramento digital. Por isso, prioriza etapas simples, campos de seleção e pouca digitação, em alinhamento ao RNF004, que prevê um fluxo rápido e compreensível para o usuário operacional.


#### 3.3.1.2. Interfaces de Fluxo Central Capataz Mobile

<div align="center">
  <sup>Figura 21 – Wireframe do fluxo central do capataz em interface mobile.</sup>
  <br><br>
  <img src="../assets/documentação/design/wireframes/wireframe_mobile_fluxo_capataz.png" width="85%" alt="Wireframe do fluxo central do capataz em interface mobile">
  <br>
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

&ensp; Os wireframes do fluxo central do Capataz mobile apresentam as telas principais de navegação após o acesso ao sistema, contemplando as áreas de início, manejo e tarefas. A modelagem busca representar como o usuário percorre as funcionalidades mais importantes da rotina operacional, como consulta de tarefas atribuídas, acesso aos registros zootécnicos e acompanhamento das atividades do dia.

&ensp; Esse fluxo se relaciona aos RF006, RF009 e RF010, além dos casos de uso UC02, UC03 e UC04, por apoiar a visualização de tarefas, o registro de tarefas relacionadas ao manejo do rebanho e a consulta ao histórico. A navegação inferior organiza os principais módulos da experiência mobile, facilitando o deslocamento entre telas e reduzindo o esforço necessário para acessar ações recorrentes do Capataz.

#### 3.3.1.3. Exemplo de Registro Zootécnico (Movimentação) Capataz Mobile 

<div align="center">
  <sup>Figura 22 – Wireframe do registro zootécnico em interface mobile.</sup>
  <br><br>
  <img src="../assets/documentação/design/wireframes/wireframe_mobile_registro_zootecnico.png" width="85%" alt="Wireframe do registro zootécnico em interface mobile">
  <br>
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

&ensp; Este wireframe apresenta um exemplo do fluxo de novo registro zootécnico a partir da opção de movimentação. Ao selecionar o botão de novo registro, o Capataz é direcionado para um formulário com campos necessários para preenchimento das informações do evento.

&ensp; O fluxo se relaciona ao RF010 e ao UC03, pois representa a submissão de registros digitais de movimentações do rebanho. A estrutura do formulário busca organizar o preenchimento em uma sequência simples, favorecendo clareza e reduzindo erros durante o registro em campo.

#### 3.3.1.4. Fluxo Central Infra Mobile 

<div align="center">
  <sup>Figura 23 – Wireframe da interface do Time de Infraestrutura em interface mobile.</sup>
  <br><br>

  <img src="../assets/documentação/design/wireframes/mobile_infra_wireframe.png" width="100%" alt="Wireframe do fluxo central do Time de Infraestrutura em interface mobile">

  <br>
  <sup>Fonte: Próprios autores (2026).</sup>
</div>


&ensp; O wireframe mobile do Time de Infraestrutura apresenta o fluxo central de consulta e tratamento de chamados na PecSync. A primeira tela funciona como página inicial do usuário técnico, exibindo sua identificação, a área de atuação, indicadores resumidos de chamados abertos e fechados, a seção de chamados do dia e a navegação inferior entre Início, Chamados e Perfil. A partir dessa navegação, o usuário acessa a tela de Chamados, na qual as demandas são organizadas em blocos de chamados em aberto e chamados fechados, com campo de busca, cards individuais, indicação de prioridade nos chamados abertos e indicação de status nos chamados fechados.

&ensp; A seleção de um card de chamado em aberto direciona o usuário para a tela de evidência do chamado, composta por botão de retorno, título da seção, campo de título, campos de seleção e área textual para descrição ou registro da evidência relacionada ao atendimento. Esse fluxo se relaciona aos RF017, RF018, RF019 e RF022, além da regra de negócio RN10 e do caso de uso UC07, por contemplar a visualização da fila de chamados direcionados ao time, a consulta de detalhes, a priorização, o registro de informações de atendimento e a separação entre demandas abertas e concluídas.


### 3.3.2. Interface Desktop

&ensp; Os wireframes na versão desktop foram modelados em baixa fidelidade para representar os fluxos operacionais dos principais usuários desktop da PecSync, os supervisores e gerentes, desde o acesso inicial até a atribuição de tarefas e visualização dos dados da operação.

#### 3.3.2.1. Interface Login Desktop  - Acesso ao Sistema (Administrativo)

<div align="center">
  <sup>Figura 24 – Wireframe da interface de acesso desktop.</sup>
  <br><br>

  <img src="../assets/documentação/design/wireframes/wireframe_desktop_acesso.png" width="100%" alt="Wireframe da interface de acesso desktop">

  <br>
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

&ensp; Os wireframes da interface de acesso desktop representam a entrada inicial na PecSync, com seleção do tipo de acesso e identificação do supervisor e gerente por usuário e senha (estabelecida internamente), sem exigência de cadastro. Essa decisão se relaciona aos RF001 e RF003, pois direciona o usuário autenticado para a interface correspondente ao seu perfil.

&ensp; A modelagem considera o perfil das entidades administrativas descritas nas personas, com uso comum em escritórios e computadores, necessidade de precisão e visualização de dados.

#### 3.3.2.2. Interface Central Desktop - Fluxo Operacional (Administrativo)

<div align="center">
  <sup>Figura 25 – Wireframe do fluxo operacional em interface desktop.</sup>
  <br><br>

  <img src="../assets/documentação/design/wireframes/wireframe_desktop_fluxo_operacional.png" width="100%" alt="Wireframe do fluxo operacional em interface desktop">

  <br>
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

&ensp; Os wireframes do fluxo central desktop para o perfil administrativo apresentam as duas telas principais da seção de Operações: Designar Tarefas e Histórico de Registros. A tela de designação concentra a criação e o acompanhamento de tarefas, combinando filtros de busca, listagem com seleção e blocos de visualização para análise do conteúdo selecionado. A tela de histórico prioriza a consulta e auditoria dos registros zootécnicos submetidos pelos Capatazes, com filtros por categoria, retiro e período organizados de forma acessível no topo da listagem.

&ensp; Esse fluxo se relaciona aos RF004, RF005, RF006, RF011 e RF021, além das User Stories US04 e US01, por suportar a criação e atribuição de tarefas a retiros, a filtragem por critérios operacionais e a consulta consolidada do histórico de registros para fins de acompanhamento e auditoria. A navegação lateral fixa organiza os módulos de Operações e Dados, permitindo que Supervisores e Gerentes alternem entre as funcionalidades sem perder o contexto da tela corrente.

#### 3.3.2.3. Interface Central Desktop - Fluxo de Dados (Administrativo)


<div align="center">
  <sup>Figura 26 – Wireframe do fluxo de dados em interface desktop.</sup>
  <br><br>

  <img src="../assets/documentação/design/wireframes/wireframe_desktop_fluxo_de_dados.png" width="100%" alt="Wireframe do fluxo de dados em interface desktop">

  <br>
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

&ensp; Os wireframes da seção de Dados apresentam as telas de Relatórios de Eventos e Chamados de Manutenção. A tela de relatórios combina blocos de visualização consolidada com gráfico comparativo por retiro, filtros múltiplos aplicáveis e botão de exportação CSV/Excel.

&ensp; O fluxo de relatórios se relaciona aos RF008, RF012 e RF013 e à US05 e US08, cobrindo a consulta filtrada dos dados zootécnicos consolidados e a exportação estruturada para análise externa. Já o fluxo de chamados se relaciona aos RF015, RF017, RF018 e RF022, e às US09, US10 e US11, suportando tanto a abertura de demandas por perfis administrativos quanto a gestão e priorização dos tickets pelo Time de Infraestrutura.

### 3.3.3 Conclusão

&ensp; Os wireframes apresentados estabeleceram a estrutura navegacional e funcional da PecSync para todos os perfis operacionais previstos, cobrindo desde o registro em campo até a gestão consolidada dos dados. As decisões de modelagem refletiram diretamente os requisitos funcionais, as regras de negócio e as necessidades identificadas nas personas, servindo de base para o desenvolvimento das interfaces de alta fidelidade.

## 3.4. Guia de estilos 

&ensp; O Guia de Estilos da PecSync constitui a principal referência visual e estrutural da aplicação, reunindo em um único documento os padrões gráficos, comportamentais e de interface que orientam o desenvolvimento consistente do sistema. Seu propósito é estabelecer uma linguagem visual unificada para os ambientes mobile e desktop, contemplando elementos como paleta de cores, tipografia, iconografia, componentes visuais e diretrizes de interação, de forma a garantir coerência, reconhecimento visual e padronização entre todas as interfaces da plataforma.

&ensp; Além de promover consistência estética e funcional, o guia atua como instrumento de alinhamento entre as equipes de design e desenvolvimento, reduzindo ambiguidades na implementação dos componentes e fortalecendo a previsibilidade da experiência do usuário. As definições documentadas foram elaboradas considerando o contexto operacional da BrPec e as características das personas identificadas no projeto, especialmente usuários com baixo letramento digital e atuação predominante em ambiente de campo, como a persona José Silva.

&ensp; Nesse contexto, as diretrizes visuais priorizam acessibilidade, clareza informacional e facilidade de interação, adotando princípios como alto contraste entre elementos, utilização de ícones semânticos, componentes com áreas amplas de interação e redução da dependência de textos extensos. Dessa forma, o Guia de Estilos busca não apenas padronizar a interface da PecSync, mas também garantir que a aplicação permaneça intuitiva, funcional e adequada às limitações operacionais presentes no ambiente rural.

### 3.4.1 Cores

&ensp;A paleta de cores da PecSync foi construída a partir das duas cores primárias do Manual da Marca e expandida para cobrir as necessidades funcionais da interface, como hierarquia de texto, profundidade de superfícies, bordas e estados semânticos de status. Todas as combinações de texto sobre fundo atingem a relação de contraste mínima de 4,5:1, atendendo ao Critério de Sucesso 1.4.3 das Diretrizes de Acessibilidade para Conteúdo Web (WCAG 2.1) estabelecidas pelo World Wide Web Consortium (W3C, 2018). Essa especificação é fundamental para garantir a leitura em campo sob luz solar direta, visto que ambientes agrícolas externos apresentam alta iluminância e reflexos severos na tela, condições nas quais o olho humano perde a capacidade de distinguir matizes antes de perder a percepção de brilho e valor, tornando o alto contraste puro um requisito de usabilidade indispensável para sistemas móveis em ambientes rurais (Gapsy Studio, 2026).

##### Cores Primárias
&ensp;As duas cores primárias da marca são a base de toda a identidade visual da interface e devem ser utilizadas sem alteração de tonalidade. 

<div align="center">
<p>Figura 27 – Paleta de cores primárias da PecSync.</p>
<img src="../assets/documentação/design/guiaDeEstilos/coresPrimarias.png" width="85%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>

&ensp;O Verde Primário (C1) é aplicado nos elementos estruturais da navegação. O Verde Ação (C2) é reservado exclusivamente para elementos que exigem ação do usuário, como botões de submissão e confirmação de registros.  


##### Cores de Texto
&ensp;A hierarquia de texto é estruturada em três níveis de cor para distinguir conteúdo principal, informações de apoio e estados inativos. 

<div align="center">
<p>Figura 28 – Paleta de cores de texto da PecSync.</p>
<img src="../assets/documentação/design/guiaDeEstilos/coresTexto.png" width="85%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>

&ensp;O Texto Principal (C3) é um quase-preto com leve tonalidade verde, mantendo harmonia com a paleta da marca e contraste de 13,7:1 sobre fundo branco. O Texto Secundário (C4) é derivado do Verde Primário com menor saturação, criando consistência cromática com contraste de 5,8:1 sobre branco. De acordo com os fundamentos de ergonomia de interfaces investigados por Alves e Paschoarelli (2021), o uso controlado de variações cromáticas baseadas na mesma matiz apoia a satisfação do usuário e reforça a identidade do produto sem comprometer a legibilidade.


##### Cores de Superfície
&ensp;As superfícies criam profundidade visual por meio de quatro tons progressivos, sem uso de sombras, preservando a legibilidade em telas de menor qualidade.

<div align="center">
<p>Figura 29 – Paleta de cores de Superfície da PecSync.</p>
<img src="../assets/documentação/design/guiaDeEstilos/coresSuperficie.png" width="85%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>

&ensp;A distinção entre Superfície Principal (C7) e Superfície Secundária (C8) permite que formulários e painéis se destaquem do fundo da página sem bordas adicionais. Todos os tons carregam leve matiz esverdeado para manter harmonia com as cores primárias da marca. Essa arquitetura de profundidade baseada estritamente na variação tonal e na luminosidade fundamenta-se nos princípios de design plano do Material Design (Google, 2024), que valida a criação de superfícies elevadas e hierarquias puramente tonais, evitando ruídos visuais decorrentes de sombras complexas, que muitas vezes tornam-se imperceptíveis em visores submetidos a condições extremas de luz e poeira no campo. Ademais, a substituição do branco puro por superfícies levemente dessaturadas reduz o ofuscamento e o cansaço visual do operador durante o uso prolongado do dispositivo. 


#### Cores de Status (Semânticas)
&ensp;As cores de status indicam o estado operacional de tarefas, registros e chamados. São aplicadas em badges, bordas laterais de cards e ícones indicadores, nunca como fundo de tela inteira. 

<div align="center">
<p>Figura 30 – Paleta de cores de status da PecSync.</p>
<img src="../assets/documentação/design/guiaDeEstilos/coresStatus.png" width="85%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>

&ensp;O status Sucesso reutiliza o Verde Ação (C2) para evitar ambiguidade com um verde adicional. O Alerta usa âmbar (C11), cor associada a atenção sem indicar falha. O Erro ou Urgente (C12) usa vermelho escurecido para adequar a semântica de urgência ao contexto profissional do agronegócio. Por fim, a Informação (C13) usa azul por ser cromaticamente distante dos verdes funcionais da interface, diferenciando estados informativos de estados de ação. Conforme discutido por Albert e Tullis (2023), o alinhamento do sistema com as convenções digitais consolidadas atua no nível perceptual e funcional do usuário, reduzindo drasticamente a carga cognitiva em momentos operacionais críticos. Ao respeitar essa gramática visual compartilhada pelo ecossistema móvel, o operador de campo consegue diagnosticar anomalias no controle do gado instantaneamente, minimizando o tempo de resposta e poupando recursos mentais que seriam divididos entre a manipulação do software e o manejo seguro dos animais. 

#### Resumo da Paleta
<div align="center">
<p>Figura 31 – Resumo da paleta de cores da PecSync.</p>
<img src="../assets/documentação/design/guiaDeEstilos/paletaCompleta.png" width="85%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>
&ensp;A paleta totaliza 27 tokens semânticos de cor, organizados em cinco grupos: 5 tokens de marca (`--color-brand-*`), 5 tokens de texto e contraste (`--color-text`, `--color-muted`, `--color-text-tertiary`, `--color-on-dark`, `--color-on-dark-muted`), 6 tokens de superfície e borda (`--color-surface-*`, `--color-border-*`), 7 tokens de status diretos (sucesso, alerta, alerta forte, erro, erro forte, informação, informação forte) e 4 tokens de superfície tonal de status (`--color-*-soft`), utilizados como fundos de chips e banners de notificação. Os tokens são implementados como variáveis CSS nativas no arquivo `tokens.css` e sobrescritos via seletor `[data-theme="dark"]` para suportar o modo escuro sem duplicação de componentes.

### 3.4.2 Tipografia

&ensp; A tipografia constitui um dos elementos centrais do Guia de Estilos do PecSync, pois interfere diretamente na legibilidade, na hierarquia visual e na forma como o usuário interpreta as informações apresentadas pela interface. No contexto do projeto, sua definição não se limita a uma escolha estética, mas está relacionada às condições reais de uso da aplicação e às necessidades dos diferentes perfis de usuários envolvidos no processo.

&ensp; Considerando que a plataforma será utilizada em um ambiente operacional do agronegócio, por perfis como capatazes, equipes de infraestrutura e gestores, a escolha tipográfica deve favorecer a leitura rápida, a clareza das informações e a identificação objetiva das ações disponíveis. Esse aspecto torna-se ainda mais relevante pelo fato de parte dos usuários acessar o sistema por dispositivos móveis, em áreas externas e em situações de trabalho no campo, nas quais a visualização pode ser impactada por luminosidade, deslocamento e urgência na execução das tarefas.

&ensp; Nesse contexto, a tipografia do PecSync foi estruturada para contribuir com a organização da interface, a diferenciação entre níveis de informação e a eficiência da navegação.

##### Tipografia Primária

&ensp; A tipografia principal da aplicação é a Montserrat, utilizada em toda a interface do PecSync. Trata-se de uma fonte sem serifa, moderna, legível e adequada para interfaces digitais que exigem clareza visual e objetividade. Sua adoção contribui para a construção de uma identidade visual limpa, profissional e coerente com a proposta tecnológica do sistema.

&ensp; Foram definidos quatro pesos tipográficos principais: Regular 400, Medium 500, SemiBold 600 e Bold 700. Essa variação permite diferenciar informações e ações sem comprometer a consistência do produto.

<div align="center">
<p>Figura 32 – Estrutura da Tipografia da PecSync.</p>
<img src="../assets/documentação/design/guiaDeEstilos/tipografia1.png" width="85%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>

&ensp; O peso Regular é destinado a informações de apoio e conteúdos complementares. O Medium aparece em campos de seleção e elementos que exigem leve destaque. O SemiBold é utilizado em nomes de usuários, identificações de seções e informações que precisam de maior evidência. Já o Bold é reservado aos títulos principais, nomes de perfis, botões de ação e indicadores que devem chamar imediatamente a atenção do usuário. Dessa forma, a interface mantém uma leitura organizada e coerente em todas as telas.

##### Hierarquia de Títulos

&ensp; A hierarquia de títulos do PecSync foi definida com base na estrutura compacta das telas mobile e na necessidade de leitura rápida em contexto operacional. Em vez de longos blocos textuais, a aplicação organiza suas informações em títulos principais, identificações de perfil, títulos de seção e nomes de blocos operacionais, criando uma hierarquia visual objetiva e funcional.

<div align="center">
<p>Figura 33 – Hierarquia de títulos da PecSync.</p>
<img src="../assets/documentação/design/guiaDeEstilos/tipografia2.png" width="85%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>

&ensp; Elementos como CAPATAZ e INFRAESTRUTURA funcionam como títulos principais das telas de acesso e identificação de perfil, recebendo maior destaque visual. Em telas operacionais, títulos como CHAMADOS — ELÉTRICA, CHAMADOS — HIDRÁULICA, CHAMADOS — CERCAS, TAREFAS DO DIA e CHAMADOS DO DIA organizam a navegação interna e permitem que o usuário compreenda rapidamente a função de cada área.

&ensp; Também fazem parte dessa hierarquia nomes de usuários, como ROGÉRIO, ÁLVARO, CLAUDNEI e GLEIDSON, além de identificações menores, como RETIRO e LOCAL. Essa distribuição de níveis de destaque evita excesso de ruído visual e facilita a identificação imediata das informações mais importantes em cada tela.

##### Textos de Interface

&ensp; Os textos de interface do PecSync foram estruturados para comunicar informações operacionais de forma curta, direta e funcional. Como a aplicação será usada em um fluxo de trabalho objetivo, os textos não foram pensados para longas leituras, mas para instruções rápidas, identificação de campos, descrição de tarefas e leitura de informações complementares.

<div align="center">
<p>Figura 34 – Textos da interface.</p>
<img src="../assets/documentação/design/guiaDeEstilos/tipografia3.png" width="85%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>

&ensp; Nos formulários de entrada, campos como NOME, RETIRO e ESPECIALIDADE utilizam tipografia clara e de boa visibilidade, favorecendo o preenchimento e a seleção de informações. Nos cards operacionais, aparecem textos como INSPEÇÃO DE CERCAS, VACINAÇÃO, além de identificações de localidade, como Local: Bodoquena 1, Local: Puga, Local: Açurizal e outras.

&ensp; Essa organização reforça a função utilitária da tipografia: cada texto deve comunicar algo essencial de forma rápida e sem ambiguidades. Assim, a interface reduz esforço cognitivo e contribui para um uso mais eficiente do sistema em tarefas de campo e acompanhamento operacional.

##### Tipografia Funcional

&ensp; Além dos títulos e textos informativos, a interface do PecSync apresenta elementos funcionais que exigem diferenciação visual clara, como botões, campos de ação e indicadores de prioridade.

<div align="center">
<p>Figura 35 – Tipografia funcional.</p>
<img src="../assets/documentação/design/guiaDeEstilos/tipografia4.png" width="85%"> 
<p>Fonte: Próprios autores (2026).</p>
</div>

&ensp; Nos botões, a tipografia é utilizada para destacar ações principais, como CONTINUAR, tornando evidente o próximo passo do fluxo. O uso de peso mais forte nesses elementos ajuda a orientar o usuário dentro da navegação e reforça a importância da ação disponível.

&ensp; Nos cards de tarefas e chamados, os indicadores de prioridade, como PRIORIDADE: BAIXA, PRIORIDADE: MÉDIA e PRIORIDADE: ALTA, combinam tipografia objetiva com diferenciação cromática, permitindo leitura rápida do nível de urgência de cada atividade. Como essas informações precisam ser compreendidas imediatamente, o uso da tipografia em conjunto com a cor fortalece a eficiência comunicacional da interface.

&ensp; A navegação inferior da aplicação utiliza predominantemente ícones, o que reduz a dependência de textos nessa área e torna a interação mais limpa e direta em telas pequenas.

### 3.4.3 Iconografia e imagens 

&ensp; Ícones e imagens são ferramentas essenciais para transformar a interface do usuário (UI) e melhorar a experiência do usuário (UX) na web. Eles servem para guiar, informar e prender a atenção do visitante em frações de segundo.

#### 3.4.3.1 Ícones

&ensp; A iconografia constitui um dos principais elementos de comunicação visual da PecSync, desempenhando papel estratégico na navegação e interpretação das funcionalidades da plataforma. No contexto operacional da BrPec, em que parte dos usuários atua predominantemente em ambiente de campo e apresenta baixo letramento digital, os ícones assumem função essencial como mecanismos de orientação semântica, permitindo identificação rápida de ações, notificações e fluxos operacionais sem dependência excessiva de leitura textual.

&ensp; Nesse sentido, a adoção de uma linguagem iconográfica padronizada busca reduzir ambiguidades na interação e tornar a experiência de uso mais intuitiva, acessível e compatível com a dinâmica prática das atividades pecuárias. Os elementos visuais utilizados devem manter associação direta com símbolos familiares ao cotidiano rural e às operações zootécnicas, contemplando referências relacionadas a manejo bovino, movimentações do rebanho, alertas operacionais e validação de tarefas.

&ensp; Além do alinhamento contextual, os ícones da PecSync devem seguir princípios de clareza visual, semântica direta e reconhecimento imediato, garantindo compreensão mesmo em condições adversas de uso, como exposição solar, movimentação constante e utilização rápida em dispositivos móveis. Dessa forma, a iconografia não atua apenas como recurso estético, mas como componente funcional indispensável para acessibilidade, padronização visual e eficiência operacional da aplicação. A seguir, são apresentados os conjuntos de ícones organizados por categoria funcional.

##### Ícones de navegação

&ensp; Os ícones de navegação orientam o usuário pelos principais fluxos da plataforma, facilitando o deslocamento entre telas e módulos sem necessidade de leitura textual.

<div align="center">
<p>Figura 36 – Ícones de navegação.</p>
<img src="../assets/documentação/design/guiaDeEstilos/icone_navegacao.png" width="85%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>

##### Ícones de Identificação de Usuário

&ensp; Esses ícones representam os diferentes perfis de acesso da plataforma, permitindo identificação visual rápida do tipo de usuário e suas permissões operacionais.

<div align="center">
<p>Figura 37 – Ícones de navegação.</p>
<img src="../assets/documentação/design/guiaDeEstilos/icone_usuario.png" width="85%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>

##### Ícones de Ações
&ensp; Os ícones de ações sinalizam operações disponíveis ao usuário como buscar, editar ou filtrar informações dentro dos fluxos da PecSync.

<div align="center">
<p>Figura 38 – Ícones de ações.</p>
<img src="../assets/documentação/design/guiaDeEstilos/icone_acoes.png" width="85%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>

##### Ícones de Manejo

&ensp; Associados às rotinas zootécnicas, esses ícones representam atividades de campo como movimentação de animais.

<div align="center">
<p>Figura 39 – Ícones de manejo.</p>
<img src="../assets/documentação/design/guiaDeEstilos/icone_manejo.png" width="85%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>

##### Ícones de Especificação

&ensp; Utilizados para categorizar o capataz e o time de infraestrutura, ou seja, esses ícones auxiliam na filtragem de informações dentro da plataforma.

<div align="center">
<p>Figura 40 – Ícones de especificação.</p>
<img src="../assets/documentação/design/guiaDeEstilos/icone_especificacao.png" width="85%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>

##### Ícones de Representação

&ensp; Esses ícones estão associados a elementos inseridos pelo próprio usuário, como imagem de perfil e visualização de dados operacionais.

<div align="center">
<p>Figura 41 – Ícones de representação.</p>
<img src="../assets/documentação/design/guiaDeEstilos/icone_representacao.png" width="85%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>

#### 3.4.3.2 Imagens

&ensp; As imagens na PecSync têm uso restrito e intencional, aparecendo apenas em contextos com finalidade operacional clara. Na versão web, a principal imagem presente é a fotografia do retiro, utilizada para identificação visual da propriedade e reforço do vínculo entre a plataforma e o ambiente real de trabalho.

&ensp; Além disso, capatazes e a equipe de infraestrutura registram imagens diretamente na plataforma como comprovação de tarefas realizadas em campo, como manutenções, instalações e intervenções operacionais. Esse uso confere às imagens um caráter funcional e probatório, tornando-as parte ativa do fluxo de trabalho e não apenas elementos de composição visual da interface.

&ensp; As diretrizes de design adotadas determinam que as imagens da PecSync possuam finalidade funcional e contextual, evitando o uso de elementos meramente decorativos que aumentem a carga visual da interface sem agregar valor informacional. Além disso, considerando o funcionamento offline da aplicação e as limitações de conectividade presentes nos retiros, os arquivos visuais devem seguir padrões de otimização e compressão, reduzindo impactos no armazenamento local, no consumo de dados e no desempenho geral da aplicação em dispositivos móveis. A seguir, são apresentados os contextos de uso de imagens na plataforma, com exemplos representativos de cada aplicação.

##### Imagem de Retiro

&ensp; A imagem abaixo representa a fotografia de identificação do retiro, exibida na plataforma para facilitar o reconhecimento visual da propriedade pelo usuário.

<div align="center">
<p>Figura 42 – Imagem de Retiro.</p>
<img src="../assets/documentação/design/guiaDeEstilos/imagemRetiro.png" width="85%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>

##### Imagem de Comprovação de Tarefa

&ensp; A imagem abaixo ilustra um exemplo de registro fotográfico enviado pelo capataz como comprovação de ocorrência em campo, neste caso o óbito de um animal, evidenciando o uso funcional e probatório das imagens dentro da plataforma.

<div align="center">
<p>Figura 43 – Imagem de Comprovação de Tarefa.</p>
<img src="../assets/documentação/design/guiaDeEstilos/imagemMorte.png" width="85%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>

---

&ensp; Dessa forma, a adoção consciente de elementos visuais na PecSync não se limita a uma decisão estética, mas constitui uma estratégia funcional voltada à acessibilidade, padronização e eficiência operacional da plataforma. Os ícones, como principal recurso visual do sistema, atuam como linguagem comum de interação para usuários com diferentes níveis de letramento digital, desde gestores com alta familiaridade tecnológica até operadores de campo com experiência digital limitada, reduzindo a curva de aprendizado e minimizando ambiguidades operacionais. As imagens, por sua vez, aparecem de forma pontual e intencional, cumprindo funções específicas de identificação e comprovação dentro dos fluxos da plataforma.

### 3.4.4 Tokens de layout

&ensp; Além dos tokens de cor, o arquivo `tokens.css` define escalas de layout que padronizam o espaçamento, a tipografia, o arredondamento de bordas e as sombras da interface. O uso de variáveis CSS nativas para esses valores garante consistência entre os ambientes mobile e desktop e reduz divergências entre os artefatos de design e o código implementado.

&ensp; A escala tipográfica é composta por seis tamanhos de texto — `xs` (0,75 rem), `sm` (0,875 rem), `md` (1 rem), `lg` (1,125 rem), `xl` (1,375 rem) e `2xl` (1,75 rem) — combinados com quatro pesos da Montserrat: Regular (400), Medium (500), SemiBold (600) e Bold (700). Essa escala reduzida elimina variações arbitrárias e assegura hierarquia visual legível nas condições de luminosidade presentes no ambiente rural.

&ensp; O espaçamento segue uma progressão de dez passos baseada em múltiplos de 0,25 rem, de `--space-1` (0,25 rem) a `--space-12` (3 rem). Os valores intermediários ausentes da escala numérica (`space-9`, `space-11`) foram omitidos intencionalmente para evitar gradações visualmente indistinguíveis em dispositivos móveis.

&ensp; A escala de raio de borda possui seis níveis — `sm` (0,25 rem), `md` (0,5 rem), `lg` (0,75 rem), `xl` (1 rem), `2xl` (1,25 rem) e `pill` (999 px) — aplicados conforme a hierarquia do componente: botões de ação primária utilizam `radius-2xl`, campos de formulário utilizam `radius-md` e chips de status utilizam `radius-pill`.

&ensp; As sombras são intencionalmente discretas: `--shadow-sm` e `--shadow-md` utilizam opacidade baixa sobre a matiz verde escura da paleta, evitando que a profundidade visual dependa de sombras pesadas, incompatíveis com telas submetidas à luz solar direta. A hierarquia de profundidade da interface é obtida prioritariamente pela variação tonal das superfícies (`--color-surface`, `--color-surface-secondary`, `--color-surface-strong`), em conformidade com os princípios de design plano estabelecidos na seção 3.4.1.

&ensp; Por fim, dois tokens de alvo de toque — `--touch-target` (3 rem / 48 px) e `--touch-target-lg` (3,5 rem / 56 px) — estabelecem as dimensões mínimas de área interativa para uso com luvas ou em condições de baixa precisão no campo, em conformidade com as diretrizes de acessibilidade móvel do WCAG 2.1.

## 3.5 Protótipo de alta fidelidade 

&ensp; O protótipo de alta fidelidade é uma representação visual detalhada da aplicação, desenvolvida com aparência próxima ao produto final. Diferentemente dos protótipos de baixa fidelidade, ele incorpora elementos como cores, tipografia, componentes interativos, organização das telas e fluxo de navegação, permitindo uma visualização mais realista da experiência do usuário.

&ensp; Sua utilização é importante no desenvolvimento do projeto porque possibilita validar a interface e a usabilidade antes da implementação definitiva do sistema. Dessa forma, é possível identificar problemas de navegação, inconsistências visuais e dificuldades de interação ainda nas etapas iniciais do desenvolvimento, reduzindo retrabalho e custos futuros. Essa abordagem fundamenta-se em princípios de design de interação e prototipação de interfaces, nos quais protótipos de alta fidelidade são empregados para avaliar fluxos de navegação, consistência visual e aspectos de usabilidade ainda antes da implementação definitiva<sup>[25](#ref25)</sup>. Além disso, o protótipo de alta fidelidade facilita a comunicação entre a equipe de desenvolvimento e os usuários envolvidos no projeto, garantindo maior alinhamento entre os requisitos do sistema e a solução proposta.

&ensp; A seguir, serão apresentadas as telas desenvolvidas no protótipo de alta fidelidade da aplicação, evidenciando a estrutura visual, os fluxos de navegação e as funcionalidades projetadas para os diferentes perfis de usuários do sistema.

&ensp; Para uma análise detalhada e em alta resolução deste protótipo, acesse o nosso [Figma](https://www.figma.com/design/OOLjRj0mU7ostSgVEnJDuS/JJ?node-id=0-1&t=qg4s3R7LBd0HYvxX-1)

### 3.5.1  Fluxo de Navegação - Capataz

&ensp; O fluxo do capataz foi desenvolvido para permitir o registro rápido de informações operacionais do rebanho, o acompanhamento de tarefas diárias e a abertura de chamados diretamente do campo. A navegação prioriza simplicidade, velocidade e interações visuais, considerando o contexto de uso em ambientes rurais com conectividade limitada e usuários com baixo letramento digital.

&ensp; As telas descritas a seguir materializam diretamente as User Stories US01 (Registrar transferência), US02 (Registrar morte de animais), US03 (Registrar nascimento), US12 (Registrar evolução do rebanho) e US13 (Visualizar e resolver tarefas), além de contemplar o fluxo de abertura de chamados previsto em US09, dando suporte aos requisitos funcionais RF002, RF006, RF009, RF010, RF014 e RF015.

&ensp; Para uma análise detalhada e em alta resolução deste protótipo, acesse o nosso [YouTube](https://www.youtube.com/shorts/X3fTsqfjNEw).

#### Tela de Seleção de Acesso e Tela de Login (Identificação do Capataz)

<div align="center">
<p>Figura 44 – Imagem da tela de acesso e tela de login.</p>
<img src="../assets/documentação/design/prototipoAlta/login_capataz.png" width="85%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>

&ensp; Esta é a tela inicial da aplicação, responsável por definir qual fluxo será utilizado pelo usuário. São apresentados dois cards de acesso: CAPATAZ e INFRAESTRUTURA.
Ao selecionar CAPATAZ, o usuário é direcionado para a tela de autenticação. Essa decisão de design, com seleção visual por cards em vez de digitação de URL ou menu de texto, está alinhada ao RF002 e ao RNF004, que preveem acesso simplificado para o perfil de campo sem exigência de senha.

&ensp; O capataz realiza sua identificação selecionando seu nome e o retiro ao qual está vinculado por meio de dropdowns. O botão CONTINUAR permanece desabilitado até que ambas as informações estejam preenchidas, evitando acessos incompletos. Após confirmar a seleção, o usuário é direcionado ao Dashboard. Essa tela atende ao RF002 (acesso por retiro sem senha) e ao RF003 (redirecionamento para interface compatível com o perfil).

#### Telas Principais: Home, Tarefas, Manejo e Perfil 

<div align="center">
<p>Figura 45 – Imagem das telas principais .</p>
<img src="../assets/documentação/design/prototipoAlta/telas_principais_capataz.png" width="85%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>

##### Dashboard (Tela Home)

&ensp; O Dashboard apresenta uma visão geral das atividades do retiro, exibindo as tarefas do dia, o nome do retiro e uma foto de identificação da propriedade. As tarefas são apresentadas em cards com indicadores visuais de prioridade (BAIXA, MÉDIA, ALTA), permitindo leitura rápida das atividades mais urgentes.
O usuário pode clicar em qualquer tarefa da lista para visualizar seus detalhes. Essa tela materializa o RF009 (visualização de tarefas atribuídas ao capataz no dia) e oferece o ponto de entrada para a US13: Visualizar e resolver tarefas.

##### Tela de Listagem de Tarefas Abertas e Fechadas

&ensp; Acessível pelo ícone de tarefas na navegação inferior, esta tela centraliza todas as tarefas abertas e fechadas atribuídas ao capataz, organizadas com indicadores visuais de prioridade. Tarefas de alta prioridade aparecem com destaque em vermelho; média, em laranja; baixa, em verde; e concluídas, em azul.
Ao selecionar uma tarefa, o usuário é direcionado para a tela de detalhes. Essa tela complementa o RF009 e os critérios de aceite CR1 e CR2 da US13.

##### Tela de Manejo

&ensp; Acessível pelo ícone de papel com "+" na navegação inferior, esta tela centraliza as funcionalidades de registro operacional do rebanho e de abertura de chamados. São apresentadas as opções: TRANSFERÊNCIA, NASCIMENTO, MORTE, EVOLUÇÃO, ADICIONAR CHAMADO e acesso ao histórico de registros realizados para possível edição.
Esta tela é o hub de acesso para as User Stories US01, US02, US03 e US12, além do fluxo de abertura de chamados da US09, agrupando em um único ponto de acesso todas as ações de registro operacional previstas no RF010 e no RF015.

##### Tela de Perfil

&ensp; A tela de perfil exibe as informações do capataz autenticado: foto, nome e retiro associado. Um botão de edição permite atualizar as informações quando necessário. O acesso é realizado pelo ícone de perfil na navegação inferior.

#### Telas de Escopo da Tarefa e Evidência da Tarefa 

<div align="center">
<p>Figura 46 – Imagem das telas de escopo da tarefa e evidência da tarefa.</p>
<img src="../assets/documentação/design/prototipoAlta/tarefas_capataz.png" width="85%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>

##### Tela de Dados da Tarefa (Objetivo da Tarefa)

&ensp; Esta tela apresenta as informações completas da tarefa selecionada em modo de leitura, exibindo quem solicitou a tarefa e o que precisa ser feito. O botão RESOLVER TAREFA inicia o processo de conclusão. Essa tela é o ponto central da US13, correspondendo ao critério de aceite CR3 (exibição de descrição e responsável) e ao RF009.

##### Tela de Evidência da Tarefa

&ensp; Após clicar em RESOLVER TAREFA, o capataz é direcionado para esta tela, onde deve registrar evidências da execução. São exigidos uma descrição da atividade realizada e uma foto como comprovação. Ao clicar em REGISTRAR, a tarefa é marcada como concluída. Essa tela atende ao RF014 (anexo de evidências visuais) e aos critérios de aceite CR4 e CR5 da US13.

#### Telas de Registro de Manejo, Adicionando Chamado e Editar Registro 

<div align="center">
<p>Figura 47 – Imagem de registro de transferência, nascimento e morte.</p>
<img src="../assets/documentação/design/prototipoAlta/telas_manejo.png" width="85%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>

##### Tela de Registrar Transferência

&ensp; Esta tela permite registrar movimentações de animais entre retiros. O capataz deve preencher os campos de Origem, Destino, Natureza da movimentação, Tipo de transporte e Categoria dos animais antes de confirmar o registro. Essa tela implementa a US01 (Registrar transferência), atendendo especialmente aos critérios CR4, CR5 e CR7 (preenchimento de quantidade, categoria e confirmação do registro). O RF010 e a regra de negócio RN08 (origem ≠ destino) se manifestam nesta tela.

##### Tela de Registrar Nascimento

&ensp; Utilizada para registrar nascimentos ocorridos no rebanho, esta tela coleta as informações de Local, Categoria dos animais e Quantidade. O botão REGISTRAR confirma o envio dos dados. Esta tela é a materialização da US03 (Registrar nascimento), cobrindo os critérios CR1 a CR6 (exibição do formulário, validação de campos obrigatórios e confirmação do registro). Relaciona-se ao RF010 e à regra RN13.

##### Tela de Registrar Morte

&ensp; Esta tela permite registrar óbitos ocorridos no rebanho. Os campos obrigatórios são Local, Categoria, Quantidade, Motivo da morte e Foto de comprovação. A exigência da imagem como evidência é um critério essencial para a rastreabilidade operacional. Esta tela implementa a US02 (Registrar morte de animais), com foco especial nos critérios CR7 e CR8 (obrigatoriedade de imagem e envio do registro). Relaciona-se ao RF010, RF014 e à regra de negócio RN06 (exigência de evidência para registros de óbito).

<div align="center">
<p>Figura 48 – Imagem de registro de evolução, dados de chamado e edição de registros.</p>
<img src="../assets/documentação/design/prototipoAlta/telas_manejo2.png" width="85%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>

##### Tela de Registrar Evolução

&ensp; Esta tela permite registrar atualizações evolutivas relacionadas ao rebanho, como mudanças de estado identificadas no campo. O capataz deve preencher os campos Local, O que era, O que é agora e Quantidade antes de confirmar o registro. Esta tela corresponde à US12, Registrar evolução do rebanho, e atende ao RF010.

##### Tela de Dados do Chamado

&ensp; Acessível pelo botão + CHAMADO na tela de Manejo, esta tela permite que o capataz abra um chamado operacional diretamente do campo. Os campos obrigatórios são Local e descrição do que precisa ser feito. O capataz pode também anexar uma foto do problema antes de confirmar com o botão ENVIAR CHAMADO. Esta tela implementa parcialmente a US09 (Chamados) na perspectiva do capataz como solicitante, atendendo ao RF015 e ao RF016 (abertura de chamado com anexo de imagem).

##### Tela de Edição de Registro (Histórico)

&ensp; Acessível pelo histórico de registros na tela de Manejo, esta tela permite ao capataz revisar e editar registros realizados dentro do período de competência em aberto. Os campos são editáveis individualmente e exibem os valores já registrados, como Local, Categoria, Quantidade, Motivo da morte e Foto de comprovação. Esta tela atende ao RF006 (acesso e edição do histórico dentro do período de competência) e aos critérios de aceite de edição presentes nas US01, US02 e US03 (ex.: CR10 de US01, CR8 de US02, CR8 de US03).

---

#### Navegação Inferior

&ensp; Após o login, todas as telas compartilham uma navegação inferior fixa para facilitar a movimentação entre funcionalidades. As opções disponíveis são: Home (retorna ao Dashboard), Tarefas (abre a listagem de tarefas), Manejo (abre a tela de registros operacionais) e Perfil (acessa a tela de perfil). Essa estrutura permite acesso rápido às principais funcionalidades da aplicação independentemente da tela em que o usuário se encontra.

### 3.5.2 Fluxo de Navegação - Técnico de Infraestrutura

&ensp; O fluxo do time de infraestrutura foi desenvolvido para permitir que operadores visualizem, acompanhem e concluam chamados operacionais de forma simples e rápida. A navegação foi projetada para minimizar etapas e priorizar interações visuais, considerando o contexto de uso em campo com foco na resolução ágil de demandas técnicas. 

&ensp; As telas descritas a seguir materializam diretamente a User Story US09 (Chamados), na perspectiva do membro de infraestrutura como executor, dando suporte aos requisitos funcionais RF003, RF017, RF018, RF019, RF022 e RF023.

&ensp; Para uma análise detalhada e em alta resolução deste protótipo, acesse o nosso [YouTube](https://www.youtube.com/shorts/Kv5-hsl6cSs).

#### Tela de Seleção de Acesso e Tela de Login (Identificação do Técnico de Infraestrutura)

<div align="center">
<p>Figura 49 – Imagem de seleção de acesso e tela de login</p>
<img src="../assets/documentação/design/prototipoAlta/login_infra.png" width="85%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>

&ensp; Esta é a tela inicial da aplicação, responsável por definir qual fluxo será utilizado pelo usuário. São apresentados dois cards de acesso: CAPATAZ e INFRAESTRUTURA.

&ensp; Ao selecionar INFRAESTRUTURA, o usuário é direcionado para a tela de identificação do responsável. Essa decisão de design, com seleção visual por cards em vez de digitação de URL ou menu de texto, está alinhada ao RF002 e ao RNF004, que preveem acesso simplificado sem exigência de senha.

&ensp; O usuário realiza sua identificação selecionando seu nome e a especialidade à qual está vinculado por meio de dropdowns. O botão CONTINUAR permanece desabilitado até que ambas as informações estejam preenchidas, evitando acessos incompletos. Após confirmar a seleção, o usuário é direcionado ao Dashboard. Essa tela atende ao RF002 (acesso sem senha) e ao RF003 (redirecionamento para interface compatível com o perfil).

#### Telas Principais: Dashboard, Listagem de Chamados e Perfil

<div align="center">
<p>Figura 50 – Imagem das telas principais</p>
<img src="../assets/documentação/design/prototipoAlta/telas_principais_infra.png" width="85%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>

##### Dashboard

&ensp; O Dashboard apresenta uma visão geral dos chamados relacionados à especialidade do usuário identificado. São exibidos cards de acesso rápido para chamados ABERTOS e FECHADOS, além da listagem dos chamados do dia, contendo local e indicador visual de prioridade.

&ensp; O usuário pode clicar nos cards ABERTOS ou FECHADOS para acessar a listagem completa, ou clicar diretamente em um chamado para visualizar seus detalhes. Essa tela atende ao RF017 (visualização dos chamados direcionados ao time) e ao RF018 (visualização dos detalhes de um ticket).

##### Tela de Listagem de Chamados Abertos e Fechados

&ensp; Acessível pelo ícone de ferramentas na navegação inferior ou pelos cards do Dashboard, esta tela centraliza todos os chamados disponíveis, organizando-os entre abertos e fechados. Chamados abertos apresentam indicadores visuais de prioridade em vermelho (alta), laranja (média) e verde (baixa), além de indicadores visuais de status em azul (concluído). Ao selecionar um chamado, o usuário é direcionado para a tela de detalhes. Essa tela complementa o RF017, o RF018, o RF022 e o RF023, além dos critérios de aceite da US09.

##### Tela de Perfil

&ensp; A tela de perfil exibe as informações do membro de infraestrutura identificado: foto, nome e especialidade associada. Um botão de edição permite atualizar as informações quando necessário. O acesso é realizado pelo ícone de perfil na navegação inferior.

#### Telas de Dados do Chamado e Evidência do Chamado

<div align="center">
<p>Figura 51 – Imagem das telas principais</p>
<img src="../assets/documentação/design/prototipoAlta/telas_chamado.png" width="85%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>

##### Tela de Dados do Chamado

&ensp; Esta tela apresenta as informações completas do chamado selecionado em modo de leitura, exibindo quem fez o chamado, o local e a descrição do que precisa ser feito, além de foto do problema quando disponível. O botão RESOLVER CHAMADO inicia o processo de conclusão. Essa tela é o ponto central da US09 na perspectiva do executor, correspondendo ao critério de aceite que prevê a exibição completa das informações do chamado antes da execução, e ao RF018.

##### Tela de Evidência do Chamado

&ensp; Após clicar em RESOLVER CHAMADO, o usuário é direcionado para esta tela, onde deve registrar evidências da execução do serviço realizado. São exigidos uma descrição da atividade executada e uma foto como comprovação. Ao clicar em REGISTRAR, o chamado é marcado como resolvido. Essa tela atende ao RF019 (alteração de status do chamado) e ao RF016 (confirmação do encerramento do chamado com registro fotográfico).

---

#### Navegação Inferior

&ensp; Após o login, todas as telas compartilham uma navegação inferior fixa para facilitar a movimentação entre funcionalidades. As opções disponíveis são: Home (retorna ao Dashboard), Ferramentas (abre a listagem de chamados) e Perfil (acessa a tela de perfil). Essa estrutura permite acesso rápido às principais funcionalidades da aplicação independentemente da tela em que o usuário se encontra.

### 3.5.3 Fluxo de Navegação - Supervisor

&ensp; O fluxo do desktop foi desenvolvido para permitir o acompanhamento estratégico e operacional da fazenda a partir de uma interface web de maior resolução. Diferente dos fluxos mobile, a navegação lateral fixa substitui a barra inferior, aproveitando o espaço disponível em telas maiores para oferecer acesso permanente a todas as seções sem interromper o conteúdo principal.

&ensp; As telas descritas a seguir materializam as User Stories US04 (Designar tarefas aos retiros), US05 (Visualizar histórico de registros), US09 (Chamados) na perspectiva do gestor como designador, e US14 (Dashboard operacional), dando suporte aos requisitos funcionais RF003, RF004, RF005, RF012, RF013, RF015 e RF021.

&ensp; Para uma análise detalhada e em alta resolução deste protótipo, acesse o nosso [YouTube](https://youtu.be/gLpPYGR1bHo).

#### Tela de Seleção de Acesso

<div align="center">
<p>Figura 52 – Imagem da tela de seleção de acesso</p>
<img src="../assets/documentação/design/prototipoAlta/login_desktop.png" width="100%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>

&ensp; Esta é a tela inicial da aplicação web, responsável por definir qual fluxo será utilizado pelo usuário. A tela apresenta fundo inteiramente verde escuro com o logo da PecSync centralizado no topo, seguido do texto "Selecione seu acesso" e dois cards brancos de acesso: GERENTE e SUPERVISOR, cada um identificado por um ícone representativo, pasta executiva para o gerente e monitor para o supervisor.

&ensp; Essa decisão de design, mantendo a seleção visual por cards também na versão desktop, preserva a coerência com o padrão adotado no mobile e está alinhada ao RF003 e ao RNF004, que preveem redirecionamento conforme perfil e identificação visual do acesso. Ao selecionar SUPERVISOR, o usuário é direcionado para a tela de login com credenciais. Essa tela atende ao RF003 (redirecionamento para interface compatível com o perfil selecionado).

#### Tela de Login (Identificação do Supervisor)

<div align="center">
<p>Figura 53 – Imagem da tela de login</p>
<img src="../assets/documentação/design/prototipoAlta/login_desktop2.png" width="100%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>

&ensp; Após selecionar SUPERVISOR na tela anterior, o usuário é direcionado para a tela de autenticação. O cabeçalho verde escuro mantém o logo da PecSync, e o corpo branco centralizado exibe o rótulo SUPERVISOR em destaque, seguido dos campos obrigatórios NOME e SENHA, e do botão CONTINUAR em verde.

&ensp; Diferentemente do fluxo do capataz no mobile, que dispensa senha e usa apenas dropdowns de identificação, o supervisor precisa inserir credenciais textuais, o que está alinhado ao maior nível de privilégio do perfil e à necessidade de controle de acesso a dados operacionais e estratégicos sensíveis. Essa tela atende ao RF001 (autenticação com nome de usuário e senha) e ao RNF004 (segurança no acesso para perfis com permissões elevadas). Após confirmar as informações, o usuário é direcionado ao Dashboard.

#### Dashboard (Home)

<div align="center">
<p>Figura 54 – Imagem da tela de dashboard</p>
<img src="../assets/documentação/design/prototipoAlta/home_desktop.png" width="100%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>

&ensp; O Dashboard é a tela inicial exibida após o login do supervisor. Apresenta uma saudação personalizada com o nome do usuário e a data atual no topo, seguida de quatro cards de indicadores operacionais consolidados de toda a operação: Total Rebanho (35.587 cabeças, com variação positiva semanal destacada em verde), Tarefas Hoje (14, com detalhamento de concluídas e atrasadas em laranja), Mortes no Mês (7, com variação semanal) e Chamados Abertos (5, com destaque em vermelho para os de alta prioridade). Cada card utiliza ícone temático e sinalização cromática para orientar a leitura executiva rápida; dados que exigem atenção imediata aparecem em vermelho ou laranja, enquanto variações positivas são destacadas em verde.

&ensp; Filtros de Retiro e Prioridade, além de barra de busca, permitem refinar a visualização antes de navegar para telas mais detalhadas. A seção inferior RETIROS exibe cards individuais por retiro: Acurizal, Aroeira, Baia Bonita, Bodoquena 1 e demais, cada um informando o total de rebanho e o capataz responsável, oferecendo ao supervisor uma visão panorâmica e rápida de toda a estrutura de campo.

&ensp; Essa tela materializa a visão geral prevista na US14 (Dashboard operacional), atendendo ao RF012 (visualização do painel de dados zootécnicos do rebanho) e ao RF013 (filtragem dos dados zootécnicos por critérios operacionais), além de servir como ponto de entrada para todas as funcionalidades da plataforma por meio da navegação lateral.

#### Tela de Designar Tarefas

<div align="center">
<p>Figura 55 – Imagem da tela de designar tarefas</p>
<img src="../assets/documentação/design/prototipoAlta/tarefas_desktop.png" width="100%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>

&ensp; Acessível pelo item DESIGNAR TAREFAS na seção OPERAÇÕES da navegação lateral, esta tela centraliza a criação e o acompanhamento de todas as tarefas atribuídas aos retiros. O conteúdo é organizado em duas colunas lado a lado: Pendentes, listando as tarefas em aberto com nome da atividade, retiro de destino e indicador visual de prioridade (verde para BAIXA, laranja para MÉDIA, vermelho para ALTA); e Histórico, com as tarefas já concluídas sinalizadas em azul com a etiqueta CONCLUÍDA.

&ensp; Filtros de Retiro e Prioridade, além de uma barra de busca, permitem ao supervisor localizar rapidamente tarefas específicas entre múltiplos retiros e níveis de urgência. O botão + TAREFAS no canto superior direito inicia o fluxo de criação de uma nova tarefa. Esta tela implementa a US04 (Designar tarefas aos retiros), complementando os critérios de aceite relacionados à visualização por prioridade e status de execução, e atende ao RF004 (criação e atribuição de tarefas pelo supervisor) e ao RF005 (visualização das tarefas atribuídas).

#### Tela de Escopo da Tarefa (Criar Nova Tarefa)

<div align="center">
<p>Figura 56 – Imagem da tela de escopo da tarefa</p>
<img src="../assets/documentação/design/prototipoAlta/tarefas_desktop2.png" width="100%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>

&ensp; Acessada ao clicar em + TAREFAS na tela anterior, esta tela apresenta um formulário centralizado com cabeçalho verde claro e título Escopo da tarefa. Os campos obrigatórios são Título, Retiro e Observações, este último com área de texto ampliada para descrições detalhadas da atividade. O botão ENVIAR ao final confirma o registro e insere a tarefa na lista de pendentes do retiro selecionado.

&ensp; A estrutura do formulário reflete a decisão de design de manter campos objetivos e diretos, evitando sobrecarga de informações no momento da criação. Essa tela implementa os critérios de aceite da US04 relacionados ao preenchimento dos dados obrigatórios da tarefa antes do envio, e atende ao RF004 (registro de novas tarefas com retiro e descrição definidos) e à regra de negócio que impede o envio sem o preenchimento completo dos campos.

#### Tela de Histórico de Registros

<div align="center">
<p>Figura 57 – Imagem da tela de histórico de registros</p>
<img src="../assets/documentação/design/prototipoAlta/registros_desktop.png" width="100%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>

&ensp; Acessível pelo item HISTÓRICO DE REGISTROS na seção OPERAÇÕES da navegação lateral, esta tela permite ao supervisor visualizar e filtrar todos os registros zootécnicos submetidos pelos capatazes ao longo do período de competência aberto. Cada registro é exibido em card com o tipo do evento em destaque (TRANSFERÊNCIA, MORTE, NASCIMENTO) acompanhado de uma etiqueta azul indicando retiro de origem e data da ocorrência.

&ensp; Filtros de Retiro, Prioridade e Data, combinados com barra de busca, oferecem granularidade para análises por período ou localidade específica. Essa tela implementa a US05 (Visualizar histórico de registros operacionais dos retiros), atendendo ao RF011 (acesso do supervisor ao histórico consolidado de registros submetidos pelos capatazes) e às regras de negócio que delimitam a visibilidade dos registros conforme o período de competência vigente.

#### Tela de Designar Chamados

<div align="center">
<p>Figura 58 – Imagem da tela designar chamados</p>
<img src="../assets/documentação/design/prototipoAlta/chamados_desktop.png" width="100%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>

&ensp; Acessível pelo item DESIGNAR CHAMADOS na seção OPERAÇÕES da navegação lateral, esta tela centraliza os chamados operacionais destinados ao time de infraestrutura. O conteúdo é organizado em duas colunas: Pendentes, com chamados abertos exibindo especialidade técnica (Elétrica, Hidráulica, Cercas), retiro e indicador visual de prioridade; e Histórico, com os chamados já resolvidos marcados em azul com a etiqueta CONCLUÍDA.

&ensp; O filtro de Especialidade permite segmentar os chamados pela área técnica envolvida, facilitando o controle da capacidade e distribuição do time de infraestrutura. O botão + CHAMADOS no canto superior direito inicia o fluxo de criação de um novo chamado. Esta tela implementa a US09 (Chamados) na perspectiva do supervisor como designador, atendendo ao RF015 (designação de chamados a especialidades específicas do time de infraestrutura) e complementando o fluxo de abertura iniciado pelo capataz no mobile.

#### Tela de Escopo do Chamado (Criar Novo Chamado)

<div align="center">
<p>Figura 59 – Imagem da tela de escopo do chamado</p>
<img src="../assets/documentação/design/prototipoAlta/chamados_desktop2.png" width="100%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>

&ensp; Acessada ao clicar em + CHAMADOS na tela anterior, esta tela apresenta um formulário centralizado com cabeçalho verde claro e título Escopo do chamado. Os campos obrigatórios são Título, Especialidade e Observações, este último com área de texto ampliada. O campo de especialidade direciona o chamado para a equipe técnica correta, elétrica, hidráulica, cercas ou outra categoria cadastrada. O botão ENVIAR confirma o registro.

&ensp; A estrutura espelha intencionalmente o formulário de criação de tarefas, mantendo consistência visual e de interação entre os dois fluxos de designação. Essa tela implementa os critérios de aceite da US09 relacionados à criação de chamados pelo supervisor com identificação da especialidade requerida, e atende ao RF015 (abertura de chamado com especialidade definida) e ao RF016 (registro de demandas técnicas com detalhamento suficiente para execução pelo time de infraestrutura).

#### Tela de Relatórios de Rebanho

<div align="center">
<p>Figura 60 – Imagem da tela de relatórios de rebanho</p>
<img src="../assets/documentação/design/prototipoAlta/relatorios_desktop.png" width="100%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>

&ensp; Acessível pelo item RELATÓRIOS na seção DADOS da navegação lateral, esta tela consolida os principais indicadores do rebanho em nível gerencial e operacional. Quatro cards no topo exibem: Total Rebanho (35.587), Total Nascimentos (740), Total Óbitos (90) e Total Transferências (10.000), com ícones temáticos para leitura imediata do estado geral da operação. O botão EXPORTAR no canto superior direito disponibiliza os dados em formato externo.

&ensp; A seção Registros do Mês apresenta um gráfico de barras horizontais segmentado por retiro (Acurizal, Aroeira, Baia Bonita, Bodoquena 1, Bodoquena 2 e outros), com diferenciação visual por tipo de evento: % Morte (vermelho), % Transferência (azul) e % Nascimento (verde). Essa visualização comparativa permite identificar rapidamente quais retiros concentram maior incidência de óbitos ou transferências no período, apoiando decisões operacionais de realocação ou intervenção. Filtros de Retiro e Manejo refinam a análise. Esta tela implementa a US14 (Dashboard operacional), atendendo ao RF012 (visualização de indicadores consolidados por retiro e período) e ao RF008 (exportação de dados operacionais para análise externa), sendo o principal instrumento de apoio à tomada de decisão estratégica do supervisor.

### 3.5.4 Fluxo de Navegação - Gerente

&ensp; O fluxo do gerente foi desenvolvido para oferecer uma visão consolidada e estratégica da operação da fazenda, sem acesso às funcionalidades operacionais disponíveis ao supervisor. A navegação lateral é composta por apenas duas opções — HOME e RELATÓRIOS — refletindo o perfil de atuação do gerente como observador analítico dos dados, e não como operador das tarefas e chamados do dia a dia. Essa restrição de interface está diretamente alinhada ao RF003 (redirecionamento para interface compatível com o perfil) e às regras de negócio que delimitam as permissões por papel.

&ensp; As telas descritas a seguir materializam a User Story US06 (Dashboard gerente) e a US05 (Gerar relatório), dando suporte aos requisitos funcionais RF003, RF008, RF012 e RF013.

&ensp; Para uma análise detalhada e em alta resolução deste protótipo, acesse o nosso [YouTube](https://www.youtube.com/watch?v=v8FAJUajbZc).

#### Tela de Seleção de Acesso e Login

&ensp; O fluxo de acesso do gerente é idêntico ao do supervisor: a tela inicial apresenta os dois cards de seleção GERENTE e SUPERVISOR, e ao selecionar GERENTE o usuário é direcionado para a tela de login com campos de NOME e SENHA e botão CONTINUAR. A exigência de senha diferencia o acesso do gerente do fluxo simplificado do capataz, refletindo o maior nível de privilégio sobre dados estratégicos. Essa tela atende ao RF001 (autenticação com nome e senha pré-cadastrados) e ao RF003 (redirecionamento para interface compatível com o perfil).

#### Dashboard (Home)

<div align="center">
<p>Figura 61 – Imagem da tela de dashboard</p>
<img src="../assets/documentação/design/prototipoAlta/home_desktop2.png" width="100%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>

&ensp; O Dashboard do gerente apresenta a mesma estrutura visual do dashboard do supervisor, saudação personalizada com nome do usuário e data atual, quatro cards de indicadores operacionais consolidados (Total Rebanho, Tarefas Hoje, Mortes no Mês e Chamados Abertos) com sinalizações cromáticas para dados que demandam atenção, e a seção RETIROS com cards individuais por retiro exibindo total de rebanho e capataz responsável. Filtros de Retiro e Prioridade e barra de busca complementam a visualização.

&ensp; A diferença essencial em relação ao supervisor está na navegação lateral: o gerente não vê as seções de OPERAÇÕES, não há acesso a Designar Tarefas, Histórico de Registros nem Designar Chamados. O gerente acessa apenas HOME e RELATÓRIOS, o que posiciona o dashboard como ponto de leitura executiva, não de intervenção operacional.

&ensp; Essa tela materializa a US06 (Dashboard gerente), atendendo aos critérios de aceite CR1, CR2, CR3 e CR4, exibição do painel com dados de transferências, mortes, nascimentos e tarefas, com totais consolidados e atualização ao refletir novos registros. Atende ao RF012 (visualização do painel de dados zootécnicos consolidados) e ao RF003 (interface restrita ao perfil gerente).

#### Tela de Relatórios de Rebanho

<div align="center">
<p>Figura 62 – Imagem da tela de relatórios de rebanho</p>
<img src="../assets/documentação/design/prototipoAlta/relatorios_desktop2.png" width="100%"> 

<p>Fonte: Próprios autores (2026).</p>
</div>

&ensp; A tela de Relatórios do gerente é idêntica à do supervisor em estrutura e conteúdo: quatro cards de indicadores no topo (Total Rebanho, Total Nascimentos, Total Óbitos, Total Transferências), gráfico de barras horizontais Registros do Mês segmentado por retiro com diferenciação visual por tipo de evento (% Morte em vermelho, % Transferência em azul, % Nascimento em verde), filtros de Retiro e Manejo, barra de busca e botão EXPORTAR.

&ensp; A presença desta tela no perfil do gerente reforça seu papel analítico: é a única funcionalidade operacional disponível além do dashboard. Essa tela implementa a US05 (Gerar relatório), cobrindo os critérios CR1, CR2, CR3 e CR4, exibição das opções de geração, seleção de tipo de movimentação, geração do relatório com filtros aplicados e exportação em formato de planilha. Atende ao RF008 (exportação de dados do rebanho em CSV/Excel), ao RF012 (visualização do painel consolidado) e ao RF013 (filtragem por retiro, tipo de dado, categoria e período), sendo o principal instrumento de apoio à tomada de decisão estratégica do gerente.


## 3.6. Modelagem do banco de dados 

### 3.6.1. Modelo Entidade-Relacionamento 

&ensp;O Modelo Entidade-Relacionamento conceitual é uma representação visual e abstrata da estrutura de dados de um sistema. Desenvolvido para comunicar, antes de qualquer linha de código, como as informações de um domínio se organizam e se relacionam, o modelo utiliza uma notação simples e padronizada: retângulos representam as entidades (os "objetos" do mundo real que o sistema precisa conhecer), losangos representam os relacionamentos entre elas, e elipses representam os atributos, ou seja, as características de cada entidade.

&ensp;Sua importância vai além da representação técnica. O MER é o ponto de partida de todo projeto de banco de dados porque permite que as regras de negócio sejam discutidas, compreendidas e validadas por todos os envolvidos, desenvolvedores, analistas e clientes, antes de qualquer implementação. Erros identificados nessa etapa custam muito menos do que os descobertos nas fases seguintes. É a partir do MER conceitual que derivam as etapas seguintes: o modelo lógico, que define tabelas, chaves primárias e estrangeiras; e o modelo físico, que traduz tudo isso em código SQL executável.

<div align="center">
<p>Figura 63 – Modelo Entidade-Relacionamento Conceitual.</p>
<img src="../assets/documentação/computação/merAtualizada.png">
<p>Fonte: Próprios autores (2026).</p>
</div>

&ensp; Para uma análise detalhada e em alta resolução deste modelo, acesse o link: [Visualizar Modelo](https://canva.link/jft3vuvzxqrokra).

### 3.6.2. Diagrama Entidade-Relacionamento (DER) 

&ensp;O Diagrama Entidade-Relacionamento (DER) é uma representação visual do modelo de dados de um sistema, um guia estrutural que evidencia as entidades (objetos ou conceitos), seus atributos (características) e os relacionamentos entre elas. No projeto PecSync, o DER organiza a forma como as informações de retiros, tarefas e registros zootécnicos se interligam, por meio de cardinalidades e da definição de chaves primárias (PK) e estrangeiras (FK), garantindo a consistência e a integridade do banco de dados.Assim, ele viabiliza a transformação da ideia inicial do sistema em uma estrutura de dados clara, organizada e funcional.

&ensp;Para que o DER fosse desenvolvido com precisão, a modelagem de dados da PecSync partiu de um Modelo Entidade-Relacionamento, etapa conceitual que permitiu identificar e organizar as principais entidades do sistema, como Usuário (e seus perfis especializados: Capataz, Supervisor, Gerente e Técnico de Infraestrutura), Retiro, Registro Zootécnico e Chamado de Manutenção, antes de qualquer definição técnica. Com essa base estabelecida, o DER foi construído para traduzir essas relações em uma estrutura formal de banco de dados, capaz de sustentar todas as operações da aplicação: desde o registro de eventos zootécnicos (nascimentos, óbitos e transferências do rebanho), até o controle de tarefas e chamados de manutenção. Dessa forma, a modelagem torna-se uma etapa indispensável do projeto, pois é ela que assegura a fiel representação das regras de negócio da BrPec na estrutura de dados, garantindo integridade, rastreabilidade e consistência das informações ao longo de todo o ciclo de uso da aplicação.

<div align="center">
  <sup> Figura 64 – Diagrama de Entidade e Relacionamento</sup>
</div>

<img src="../assets/documentação/computação/derAtualizada.png">

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

&ensp; Para uma análise detalhada e em alta resolução deste diagrama, acesse o link: [Visualizar Diagrama](https://lucid.app/lucidchart/278c2b7f-de79-414c-8d1a-2e18c374ab25/edit?viewport_loc=-3874%2C739%2C4073%2C2017%2C0_0invitationId=inv_de796079-cfdb-42c4-aaa4-dea0f83071c5).


&ensp;A seguir, a tabela de rastreabilidade apresenta a correspondência entre os Requisitos Funcionais do sistema e as tabelas da DER, evidenciando quais entidades do banco de dados são manipuladas por cada requisito. Essa relação permite verificar o alinhamento entre a especificação funcional e a estrutura de dados modelada, garantindo que nenhum requisito opere sobre entidades ausentes no modelo e que todas as tabelas da DER possuam ao menos um requisito que as justifique.

<div align="center">
  <sup>Quadro 36 – Tabela de Rastreabilidade - Requisitos Funcionais × Tabelas da DER</sup>
</div>

| RF | Descrição | Tabelas da DER Envolvidas |
|----|-----------|---------------------------|
| RF001 | Autenticação de usuários | `Usuario`, `Capataz`, `Supervisor`, `Gerente`, `Tecnico_De_Infraestrutura` |
| RF002 | Acesso do Capataz por retiro | `Capataz`, `Retiro`, `Usuario` |
| RF003 | Redirecionamento por perfil | `Usuario`, `Capataz`, `Supervisor`, `Gerente`, `Tecnico_De_Infraestrutura` |
| RF004 | Criar e atribuir tarefas | `Tarefa`, `Retiro`, `Capataz`, `Supervisor` |
| RF005 | Visualizar todas as tarefas | `Tarefa`, `Retiro` |
| RF006 | Capataz consulta, edita e exclui seus próprios registros no período aberto | `Registro_Zootecnico`, `Nascimento`, `Obito`, `Transferencia`, `Capataz` |
| RF007 | Ocultar registros de períodos anteriores na visão do Capataz | `Registro_Zootecnico`, `Capataz` |
| RF008 | Exportar dados do rebanho em CSV/Excel | `Registro_Zootecnico`, `Nascimento`, `Obito`, `Transferencia`, `Retiro`, `Relatorio`, `Planilha` |
| RF009 | Capataz visualiza tarefas do dia | `Tarefa`, `Capataz` |
| RF010 | Submeter registros zootécnicos | `Registro_Zootecnico`, `Nascimento`, `Obito`, `Transferencia`, `Capataz`, `Retiro` |
| RF011 | Filtrar tarefas por retiro e/ou data | `Tarefa`, `Retiro` |
| RF012 | Visualizar painel de dados zootécnicos | `Registro_Zootecnico`, `Nascimento`, `Obito`, `Transferencia`, `Retiro` |
| RF013 | Filtrar dados zootécnicos | `Registro_Zootecnico`, `Nascimento`, `Obito`, `Transferencia`, `Retiro` |
| RF014 | Registrar observações e anexar evidências ao registro zootécnico | `Anexo`, `Registro_Zootecnico` |
| RF015 | Abrir chamado de manutenção | `Chamado_De_Manutencao`, `Capataz`, `Supervisor`, `Retiro` |
| RF016 | Anexar arquivos a chamados | `Anexo`, `Chamado_De_Manutencao` |
| RF017 | Time de Infraestrutura visualiza tickets | `Chamado_De_Manutencao`, `Tecnico_De_Infraestrutura` |
| RF018 | Ver detalhes de um ticket | `Chamado_De_Manutencao`, `Retiro`, `Capataz` |
| RF019 | Alterar status do ticket | `Chamado_De_Manutencao`, `Tecnico_De_Infraestrutura` |
| RF020 | Encerrar sessão | `Usuario` |
| RF021 | Histórico de registros validados | `Registro_Zootecnico`, `Capataz` |
| RF022 | Atribuir prioridade a ticket | `Chamado_De_Manutencao` |
| RF023 | Exibir tickets ordenados por prioridade | `Chamado_De_Manutencao` |
| RF024 | Armazenamento local e sincronização offline | `Registro_Zootecnico`, `Tarefa` |

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

### 3.6.3. Modelo Relacional e Modelo Físico 

&ensp; O modelo relacional do banco de dados foi desenvolvido para organizar e relacionar as informações do sistema de forma estruturada, garantindo integridade, segurança e desempenho nas operações. Nesta seção são apresentados os diagramas das tabelas, seus relacionamentos e as migrations DDL utilizadas na implementação do banco, incluindo comandos como CREATE TABLE, CREATE INDEX e constraints PRIMARY KEY, FOREIGN KEY, NOT NULL, UNIQUE e CHECK.

&ensp; A estrutura do sistema é composta por entidades responsáveis pelo gerenciamento de usuários, retiros, tarefas, registros zootécnicos, chamados de manutenção e anexos. Além disso, o modelo utiliza tabelas auxiliares para controle de níveis de acesso e especialidades técnicas, permitindo uma organização eficiente dos dados e suporte adequado às operações realizadas no sistema agropecuário.

<div align="center">
  <sup>Figura 65 – Modelo relacional do banco de dados da PecSync.</sup>
  <br><br>
  <img src="../assets/documentação/computação/diagrama_modelo_relacional.png" width="100%" alt="Modelo relacional do banco de dados da PecSync">
  <br>
  <sup>Fonte: Autoria própria (2026).</sup>
</div>

&ensp; O arquivo DDL executável da migration está disponível em [`database_scripts/migration.sql`](../database_scripts/migration.sql). Esse arquivo concentra a criação da extensão `pgcrypto`, das tabelas, chaves primárias, chaves estrangeiras, constraints `NOT NULL`, `UNIQUE` e `CHECK`, triggers, índices e dados iniciais necessários para a estrutura física do banco de dados.

**Palavras Reservadas e Recursos SQL Utilizados.**

&ensp; Abaixo segue a tabela das palavras reservadas e dos principais recursos SQL utilizados no desenvolvimento do banco de dados, esses comandos e ferramentas foram fundamentais para a criação da estrutura do sistema, permitindo a definição das tabelas, relacionamentos, regras de validação, índices e mecanismos de segurança. Esses elementos contribuem diretamente para a segurança, desempenho, organização e escalabilidade do banco de dados, tornando a estrutura mais eficiente para o gerenciamento das operações do sistema.

<div align="center">
  <sup>Quadro 37 – Tabela das palavras reservadas e recursos SQL ultilizados</sup>
</div>

| Palavra/Comando | Função |
|---|---|
| ```CREATE EXTENSION``` | Habilita extensões no PostgreSQL |
| ```pgcrypto``` | Extensão para criptografia e UUID |
| ```CREATE TABLE``` | Cria tabelas |
| ```CREATE FUNCTION``` | Cria funções no banco |
| ```CREATE TRIGGER``` | Cria gatilhos automáticos |
| ```CREATE INDEX``` | Cria índices para otimização |
| ```PRIMARY KEY``` | Define chave primária |
| ```FOREIGN KEY``` | Define chave estrangeira |
| ```REFERENCES``` | Cria relacionamentos |
| ```UUID``` | Identificador único universal |
| ```gen_random_uuid()``` | Gera UUID automaticamente |
| ```VARCHAR``` | Texto com tamanho definido |
| ```TEXT``` | Texto livre |
| ```BOOLEAN``` | Valor lógico |
| ```INTEGER``` | Número inteiro |
| ```DATE``` | Data |
| ```TIMESTAMPTZ``` | Data e hora com fuso horário |
| ```CHECK``` | Regra de validação |
| ```UNIQUE``` | Garante valores únicos |
| ```NOT NULL``` | Campo obrigatório |
| ```DEFAULT``` | Valor padrão |
| ```INSERT INTO``` | Inserção de dados |
| ```SELECT``` | Consulta de dados |
| ```JOIN``` | Junção entre tabelas |
| ```WHERE``` | Filtro de dados |
| ```ORDER BY``` | Ordenação |
| ```GROUP BY``` | Agrupamento |
| ```NOW()``` | Retorna data/hora atual |
| ```CURRENT_TIMESTAMP``` | Timestamp atual |
| ```ON DELETE CASCADE``` | Remove registros relacionados automaticamente |
| ```BEFORE INSERT OR UPDATE``` | Executa trigger antes de inserir/atualizar |
| ```RAISE EXCEPTION``` | Lança exceções personalizadas |
| ```CHECK IN``` | Restringe valores permitidos |
| ```INDEX``` | Otimização de consultas |
| ```plpgsql``` | Linguagem procedural do PostgreSQL |

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

---

**Estrutura Geral do Banco**

&ensp; Abaixo é apresentada a estrutura geral do banco de dados, demonstrando os principais relacionamentos entre as tabelas do sistema, a modelagem foi desenvolvida com o objetivo de organizar as informações de forma hierárquica e relacional, garantindo integridade, rastreabilidade e eficiência no gerenciamento dos dados.

```text
nivel_usuario
│
├── usuarios
│   ├── tarefas
│   ├── chamados_manutencao
│   ├── registros_zootecnicos
│   └── usuarios_especialidades
│       └── especialidades
│
└── retiros
    ├── tarefas
    ├── chamados_manutencao
    ├── registros_zootecnicos
    │   ├── nascimentos
    │   ├── obitos
    │   ├── transferencias
    │   └── anexos
    └── transferencias
        ├── retiro_origem_id
        └── retiro_destino_id

chamados_manutencao
└── anexos
```

---

**Principais Entidades do Sistema**

&ensp; A seguir são apresentadas as principais entidades que compõem o banco de dados do sistema, bem como suas respectivas finalidades dentro da aplicação. Cada tabela foi desenvolvida para atender às necessidades operacionais e organizacionais do sistema, permitindo o gerenciamento estruturado das informações relacionadas aos usuários, retiros, atividades zootécnicas e processos de manutenção.

<div align="center">
  <sup>Quadro 38 – Tabela das principais entidades e suas finalidades</sup>
</div>

| Tabela | Finalidade |
|---|---|
| ```nivel_usuario``` | Define os níveis de acesso do sistema |
| ```usuarios``` | Cadastro de usuários |
| ```retiros``` | Cadastro de retiros/fazendas |
| ```especialidades``` | Especialidades da equipe de infraestrutura |
| ```usuarios_especialidades``` | Relacionamento entre usuários e especialidades |
| ```registros_zootecnicos``` | Registros de movimentação animal |
| ```nascimentos``` | Detalhes de registros de nascimento |
| ```obitos``` | Detalhes de registros de óbito |
| ```transferencias``` | Controle de transferências de animais |
| ```chamados_manutencao``` | Chamados de manutenção |
| ```anexos``` | Arquivos vinculados a registros ou chamados |
| ```tarefas``` | Controle de tarefas operacionais |

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

---

**Recursos Avançados Utilizados**

&ensp; A seguir são apresentados os principais recursos avançados utilizados no desenvolvimento do banco de dados. Esses mecanismos foram implementados com o objetivo de aumentar a segurança, integridade, desempenho e organização das informações armazenadas no sistema.

<div align="center">
  <sup>Quadro 39 – Tabela de recursos avançados utilizados</sup>
</div>

| Recurso | Objetivo |
|---|---|
| Trigger `trg_validar_usuario` | Validação automática de regras de negócio |
| Function `validar_usuario()` | Garante consistência dos usuários |
| Índices (`CREATE INDEX`) | Melhor desempenho em consultas |
| UUID | Maior segurança e escalabilidade |
| CHECK Constraints | Validação de dados diretamente no banco |
| ON DELETE CASCADE | Exclusão automática de dependências |
| Relacionamentos N:N | Implementados via `usuarios_especialidades` |
| Controle de status | Padronização de fluxos operacionais |
| Soft delete lógico | Campo `ativo` para desativação sem exclusão física |

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

**Sistema de teste do Banco de Dados**

&ensp; O teste disponível em [Acessar teste do banco de dados](https://teste-bd-pecsync.netlify.app/) foi criado como uma interface simples para realização de testes e validações do banco de dados, o objetivo é apenas permitir a inserção e consulta básica das informações armazenadas no banco de dados PostgreSQL, auxiliando na verificação das regras de negócio, relacionamentos e funcionamento das operações implementadas.

&ensp; A aplicação foi construída com foco exclusivamente na integração e consumo da estrutura do banco de dados, e não relacionados a design, experiência do usuário ou identidade visual. Dessa forma, a interface não representa a solução, servindo apenas como apoio durante o processo de desenvolvimento e validação na modelagem relacional do projeto.

**Conclusão**

&ensp; Por fim, o desenvolvimento do banco de dados permitiu a criação de uma estrutura relacional organizada, segura e escalável para atender às necessidades do sistema agropecuário. A modelagem foi construída aplicando boas práticas de banco de dados, como normalização, utilização de chaves primárias e estrangeiras, constraints de validação, índices de otimização e mecanismos de integridade referencial.


### 3.6.4. Consultas SQL e lógica proposicional 

&ensp; Nesta seção, abordam-se as consultas SQL (Structured Query Language), as quais configuram a forma de extrair, consultar e modificar valores armazenados em tabelas existentes, ou criar novas tabelas de maneira temporária ou permanente, permitindo a organização e a apresentação das informações de forma personalizada.

&ensp; Para analisar o comportamento dessas consultas, utiliza-se a lógica proposicional. De acordo com a obra Matemática Discreta: uma introdução aberta, de Oscar Levin, é necessário compreender que uma proposição é caracterizada como uma afirmação declarativa que pode ser classificada unicamente como verdadeira ou falsa.

&ensp; A lógica proposicional estuda como essas afirmações interagem entre si, sem se preocupar isoladamente com o conteúdo subjetivo de cada uma. Desse modo, a conexão com as consultas SQL ocorre porque as cláusulas de filtragem (como o `WHERE`) funcionam exatamente como proposições compostas, em que as condições lógicas testadas no banco de dados determinam se um registro (linha) será selecionado ou afetado pela instrução. Assim, valida-se matematicamente que as regras de negócio do sistema funcionem perfeitamente e sem ambiguidades.

&ensp; Sobre este contexto, utilizam-se os chamados conectivos lógicos e operadores de comparação para indicar o tipo de relacionamento existente entre as proposições, permitindo expressar condições complexas em uma consulta. O mapeamento de filtros em bancos de dados relacionais concentra-se primordialmente nos seguintes componentes lógicos e operacionais: 

<div align="center">
  <sup>Quadro 40 – Conectivos lógicos aplicados ao SQL</sup>
</div> 

| Operação lógica | Equivalente no SQL | Representação matemática | Significado prático no banco de dados | Explicação e impacto tecnológico |
| :--- | :--- | :---: | :--- | :--- |
| **Conjunção (E)** | `AND` | $\wedge$ | A linha só é afetada se todas as condições associadas forem verdadeiras. | Atua como um filtro restritivo na cláusula `WHERE`. Do ponto de vista matemático, a interseção de dados exige a simultaneidade dos fatos lógicos. Portanto, quanto mais condições forem unidas por `AND`, menor tende a ser o volume de registros retornados pelo banco de dados. |
| **Disjunção (OU)** | `OR` | $\vee$ | A linha é afetada se pelo menos uma das condições associadas for verdadeira. | Funciona como um filtro expansivo. Permite que múltiplos cenários de negócio mutuamente exclusivos ou independentes qualifiquem a mesma linha para o resultado final da consulta. |
| **Negação (NÃO)** | `NOT` | $\neg$ | Inverte o valor lógico da proposição (o que é verdadeiro torna-se falso). | É utilizada para exclusões controladas de estados específicos. Matematicamente, ela inverte a matriz de resultados de uma proposição, permitindo ignorar de forma explícita registros indesejados. |
| **Casamento de padrões** | `LIKE` | Proposição simples ($p$) | Avalia como verdadeira a linha em que uma cadeia de texto obedece a um padrão parcial. | É um operador de comparação textual por aproximação. Em termos de lógica proposicional, cada instrução contendo `LIKE` gera uma proposição simples (verdadeira ou falsa), que testa se a propriedade de pertinência de uma subcadeia de caracteres existe dentro de um campo de texto (usando o coringa `%`). |
| **Pertinência a conjuntos** | `IN` | Cadeia de disjunções ($\vee$) | Avalia como verdadeira a linha cujo valor pertence a uma lista finita de opções. | Para a lógica formal, uma cláusula utilizando `IN` equivale a uma cadeia simplificada de disjunções ($\vee$). |

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>


&ensp; Dentro do banco de dados do PecSync, foram utilizadas as seguintes consultas SQL.

``` sql
-- Consulta 1: Busca os chamados de manutenção pendentes para um supervisor.
SELECT id, titulo, prioridade, status_chamado 
FROM chamados_manutencao
WHERE status_chamado = 'aberto' 
  AND prioridade IN ('alta', 'media');

-- Consulta 2: Exclusão de registro zootécnico por prazo de competência pelo capataz.
DELETE FROM registros_zootecnicos
WHERE id = 'c39247eb-fa2e-4b71-9ec5-79402e3b216c'
AND data_registro >= DATE_TRUNC('month', CURRENT_DATE);

-- Consulta 3: Atualização operacional de chamados de infraestrutura pendentes.
UPDATE chamados_manutencao
SET status_chamado = 'em_andamento'
WHERE status_chamado = 'aberto'
  AND prioridade IN ('alta', 'media')
  AND NOT (aberto_por_id IN (
      SELECT id 
      FROM usuarios
      JOIN nivel_usuario nu ON nu.id = nivel_usuario_id
      WHERE nu.nome = 'gerente'
  ));

-- Consulta 4: Requisita pendências críticas e identificação de gargalos operacionais.
SELECT id, titulo, prioridade, status_tarefa
FROM tarefas
WHERE titulo LIKE '%Vacinação%'
AND NOT (status_tarefa = 'concluida' OR status_tarefa = 'cancelada');

-- Consulta 5: Solicita o balanço demográfico volumétrico e evolução biológica por retiro.
SELECT
    r.nome AS retiro,
    COALESCE(SUM(CASE WHEN rz.tipo = 'nascimento' THEN rz.quantidade ELSE 0 END), 0) AS total_nascimentos,
    COALESCE(SUM(CASE WHEN rz.tipo = 'obito' THEN rz.quantidade ELSE 0 END), 0) AS total_obitos,
    COALESCE(SUM(CASE WHEN rz.tipo = 'nascimento' THEN rz.quantidade WHEN rz.tipo = 'obito' THEN -rz.quantidade ELSE 0 END), 0) AS saldo_crescimento_liquido
FROM retiros r
LEFT JOIN registros_zootecnicos rz ON rz.retiro_id = r.id 
                                  AND (rz.tipo = 'nascimento' OR rz.tipo = 'obito')
WHERE r.ativo = TRUE
GROUP BY r.nome
ORDER BY r.nome;

```
&ensp; A seguir, apresentam-se as consultas SQL selecionadas do ecossistema da aplicação web, acompanhadas de suas respectivas modelagens formais e validações analíticas por tabelas-verdade.

### 3.6.4.1. Consulta 1: Busca os chamados de manutenção pendentes para um supervisor.

&ensp; Esta query busca a listagem de chamados de manutenção pendentes para um supervisor, retornando as informações operacionais de reparo e o nível de urgência cadastrados no sistema PecSync. Ela filtra o dashboard em tempo real, garantindo que o supervisor visualize apenas as ocorrências com status 'aberto' e que façam parte das prioridades mais críticas ('alta' ou 'media'). 

<div align="center">
  <sup>Quadro 41 – Lógica proposicional da consulta SQL de filtragem de chamados ativos pelo supervisor. </sup>
</div>

| Componente | Descrição |
| :---: | :--- |
| **Expressão SQL** | `SELECT id, titulo, prioridade, status_chamado` <br> `FROM chamados_manutencao` <br> `WHERE status_chamado = 'aberto'` <br> `AND prioridade IN ('alta', 'media');` |
| **Proposições lógicas** | $A$: O atributo `status_chamado` é igual a 'aberto'. <br> $B$: O atributo `prioridade` é igual a 'alta'. <br> $C$: O atributo `prioridade` é igual a 'media'. |
| **Expressão lógica proposicional** | $$A \land (B \lor C)$$ |
| **Tabela verdade** | <table><thead><tr><th>$A$</th><th>$B$</th><th>$C$</th><th>$B \lor C$</th><th>$A \land (B \lor C)$</th></tr></thead><tbody><tr><td>V</td><td>V</td><td>V</td><td>V</td><td>V</td></tr><tr><td>V</td><td>V</td><td>F</td><td>V</td><td>V</td></tr><tr><td>V</td><td>F</td><td>V</td><td>V</td><td>V</td></tr><tr><td>V</td><td>F</td><td>F</td><td>F</td><td>F</td></tr><tr><td>F</td><td>V</td><td>V</td><td>V</td><td>F</td></tr><tr><td>F</td><td>V</td><td>F</td><td>V</td><td>F</td></tr><tr><td>F</td><td>F</td><td>V</td><td>V</td><td>F</td></tr><tr><td>F</td><td>F</td><td>F</td><td>F</td><td>F</td></tr></tbody></table> |

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

&ensp; Nas imagens apresentadas, é possível observar a validação do banco de dados utilizando dados fictícios estruturados para fins de teste. A primeira interface exibe a listagem completa dos chamados cadastrados, englobando diferentes estados de ciclo de vida, tais como registros 'abertos', 'em andamento' e 'concluídos'.

&ensp; Sequencialmente, ao aplicar a consulta SQL filtrada, observa-se que o retorno dos dados ocorre de maneira correta e esperada, listando apenas os chamados que atendem simultaneamente aos critérios estabelecidos nas cláusulas de condição (`status_chamado` = 'aberto' e prioridade em 'alta' ou 'media'). Isso comprova a integridade e a assertividade das regras de negócio implementadas na camada de dados.

<table>
  <tr>
    <td align="center" valign="top" width="50%">
      <p style="margin: 0 0 10px 0; font-size: 13px;">Figura 66 – Dados utilizados na consulta do banco de dados.</p>
      <img src="../assets/documentação/computação/consulta_sql/dados_primeira_SQL.png" style="width: 100%; max-height: 250px; object-fit: contain;" alt="Dados de consulta da primeira pesquisa sql">
      <p style="margin: 10px 0 0 0; font-size: 13px;">Fonte: Próprios autores (2026).</p>
    </td>
    <td align="center" valign="top" width="50%">
      <p style="margin: 0 0 10px 0; font-size: 13px;">Figura 67 – Imagem da primeira consulta SQL.</p>
      <img src="../assets/documentação/computação/consulta_sql/primeira_consulta.png" style="width: 100%; max-height: 250px; object-fit: contain;">
      <p style="margin: 10px 0 0 0; font-size: 13px;">Fonte: Próprios autores (2026).</p>
    </td>
  </tr>
</table>

### 3.6.4.2. Consulta 2: Exclusão de registro zootécnico por prazo de competência pelo capataz.

&ensp; Esta query executa a exclusão física de um registro zootécnico no sistema PecSync, permitindo que o Capataz remova lançamentos incorretos diretamente do banco de dados. Para garantir a consistência e a segurança das auditorias financeiras e produtivas da fazenda, a operação é submetida a uma regra de negócio restrita (período de competência): a deleção só é homologada se o identificador correspondente for localizado e se a data original do registro pertencer ao mês vigente, impedindo a alteração retroativa de dados de meses passados já consolidados pela gerência. 

<div align="center">
  <sup> Quadro 42 – Lógica proposicional da consulta SQL de exclusão de registro por prazo de competência pelo capataz. </sup>
</div>

| Componente | Descrição |
| :---: | :--- |
| **Expressão SQL** | `DELETE FROM registros_zootecnicos` <br> `WHERE id = 'c39247eb-fa2e-4b71-9ec5-79402e3b216c'` <br> `AND data_registro >= DATE_TRUNC('month', CURRENT_DATE);` |
| **Proposições lógicas** | $A$: O identificador do registro (`id`) é igual a 'c39247eb-fa2e-4b71-9ec5-79402e3b216c'. <br> $B$: A data do registro (`data_registro`) é maior ou igual ao primeiro dia do mês atual. |
| **Expressão lógica proposicional** | $$A \land B$$ |
| **Tabela verdade** | <table><thead><tr><th>$A$</th><th>$B$</th><th>$A \land B$</th></tr></thead><tbody><tr><td>V</td><td>V</td><td>V</td></tr><tr><td>V</td><td>F</td><td>F</td></tr><tr><td>F</td><td>V</td><td>F</td></tr><tr><td>F</td><td>F</td><td>F</td></tr></tbody></table> |

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div> 

&ensp; Nas imagens apresentadas, é possível observar a validação do banco de dados utilizando dados fictícios estruturados para fins de teste operados na tabela `registros_zootecnicos`. A primeira interface exibe a listagem completa dos registros zootécnicos ativos da fazenda, incluindo dados gerados dentro do mês vigente e lançamentos históricos consolidados em períodos anteriores.

&ensp; Ao aplicar a instrução SQL de deleção (`DELETE`), observa-se que o banco de dados processa o comando de maneira correta e esperada, aplicando a remoção física estritamente quando os critérios lógicos estabelecidos na cláusula de condição (`WHERE`) são plenamente satisfeitos de forma simultânea (identificador idêntico ao selecionado e data de registro contida na janela mensal corrente). Isso comprova a integridade, a assertividade e o cumprimento rigoroso das regras de conformidade temporal implementadas na camada de persistência.

<table>
  <tr>
    <td align="center" valign="top" width="50%">
      <p style="margin: 0 0 10px 0; font-size: 13px;">Figura 68 – Dados utilizados na consulta do banco de dados.</p>
      <img src="../assets/documentação/computação/consulta_sql/segunda_consulta_dados.png" style="width: 100%; max-height: 250px; object-fit: contain;" alt="Dados de consulta da segunda pesquisa sql">
      <p style="margin: 10px 0 0 0; font-size: 13px;">Fonte: Próprios autores (2026).</p>
    </td>
    <td align="center" valign="top" width="50%">
      <p style="margin: 0 0 10px 0; font-size: 13px;">Figura 69 – Imagem do resultado após consulta SQL.</p>
      <img src="../assets/documentação/computação/consulta_sql/apos_segunda_consulta.png" style="width: 100%; max-height: 250px; object-fit: contain;">
      <p style="margin: 10px 0 0 0; font-size: 13px;">Fonte: Próprios autores (2026).</p>
    </td>
  </tr>
</table>

### 3.6.4.3. Consulta 3: Atualização operacional de chamados de infraestrutura pendentes.

&ensp; Esta query realiza a atualização em lote do progresso de chamados de infraestrutura na propriedade. O comando altera o campo `status_chamado` para 'em_andamento' na tabela `chamados_manutencao` para todos os registros que possuam status atual do chamado estritamente como 'aberto', que façam parte das prioridades mais críticas ('alta' ou 'media') e cujo chamado não tenha sido aberto por um usuário de nível gerente, garantindo que chamados de alta governança corporativa não sejam movimentados automaticamente

<div align="center">
  <sup> Quadro 43 – Lógica proposicional da consulta SQL de modificação de chamados de infraestrutura pelo supervisor. </sup>
</div>

| Componente | Descrição |
| :---: | :--- |
| **Expressão SQL** | `UPDATE chamados_manutencao` <br> `SET status_chamado = 'em_andamento'` <br> `WHERE status_chamado = 'aberto'` <br> `AND prioridade IN ('alta', 'media')` <br> `AND NOT (aberto_por_id IN (SELECT id FROM usuarios JOIN nivel_usuario nu ON nu.id = nivel_usuario_id WHERE nu.nome = 'gerente'));` |
| **Proposições lógicas** | $A$: O atributo `status_chamado` é igual a 'aberto'. <br> $B$: O atributo `prioridade` é igual a 'alta'. <br> $C$: O atributo `prioridade` é igual a 'media'. <br> $D$: O identificador do criador do chamado (`aberto_por_id`) pertence ao conjunto de IDs de utilizadores de nível 'gerente'. |
| **Expressão lógica proposicional** | $$A \land (B \lor C) \land \neg D$$ |
| **Tabela verdade** | <table><thead><tr><th>$A$</th><th>$B$</th><th>$C$</th><th>$D$</th><th>$\neg D$</th><th>$B \lor C$</th><th>$A \land (B \lor C) \land \neg D$</th></tr></thead><tbody><tr><td>V</td><td>V</td><td>V</td><td>V</td><td>F</td><td>V</td><td>F</td></tr><tr><td>V</td><td>V</td><td>V</td><td>F</td><td>V</td><td>V</td><td>V</td></tr><tr><td>V</td><td>V</td><td>F</td><td>V</td><td>F</td><td>V</td><td>F</td></tr><tr><td>V</td><td>V</td><td>F</td><td>F</td><td>V</td><td>V</td><td>V</td></tr><tr><td>V</td><td>F</td><td>V</td><td>V</td><td>F</td><td>V</td><td>F</td></tr><tr><td>V</td><td>F</td><td>V</td><td>F</td><td>V</td><td>V</td><td>V</td></tr><tr><td>V</td><td>F</td><td>F</td><td>V</td><td>F</td><td>F</td><td>F</td></tr><tr><td>V</td><td>F</td><td>F</td><td>F</td><td>V</td><td>F</td><td>F</td></tr><tr><td>F</td><td>V</td><td>V</td><td>V</td><td>F</td><td>V</td><td>F</td></tr><tr><td>F</td><td>V</td><td>V</td><td>F</td><td>V</td><td>V</td><td>F</td></tr><tr><td>F</td><td>V</td><td>F</td><td>V</td><td>F</td><td>V</td><td>F</td></tr><tr><td>F</td><td>V</td><td>F</td><td>F</td><td>V</td><td>V</td><td>F</td></tr><tr><td>F</td><td>F</td><td>V</td><td>V</td><td>F</td><td>V</td><td>F</td></tr><tr><td>F</td><td>F</td><td>V</td><td>F</td><td>V</td><td>V</td><td>F</td></tr><tr><td>F</td><td>F</td><td>F</td><td>V</td><td>F</td><td>F</td><td>F</td></tr><tr><td>F</td><td>F</td><td>F</td><td>F</td><td>V</td><td>F</td><td>F</td></tr></tbody></table> |

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div> 

&ensp; Nas imagens apresentadas, é possível observar a validação do banco de dados utilizando dados fictícios estruturados para fins de teste. A primeira interface exibe a listagem dos chamados cadastrados antes da modificação, englobando diferentes estados de prioridades e ciclos de vida, tais como registros com status 'aberto'.

&ensp; Sequencialmente, ao aplicar a consulta SQL de atualização, observa-se que a modificação dos dados ocorre de maneira correta e esperada, alterando o status para 'em_andamento' apenas dos chamados que atendem simultaneamente aos critérios estabelecidos nas cláusulas de condição (status igual a 'aberto', prioridade configurada em 'alta' ou 'media' e nível do criador obrigatoriamente diferente de 'gerente'). Isso comprova a integridade, o cumprimento estrito das regras de hierarquia de governança corporativa e a assertividade das regras de negócio implementadas na camada de dados.

<table>
  <tr>
    <td align="center" valign="top" width="50%">
      <p style="margin: 0 0 10px 0; font-size: 13px;">Figura 70 – Dados utilizados na consulta do banco de dados.</p>
      <img src="../assets/documentação/computação/consulta_sql/terceira_consulta_dados.png" style="width: 100%; max-height: 250px; object-fit: contain;" alt="Dados de consulta da terceira consulta sql">
      <p style="margin: 10px 0 0 0; font-size: 13px;">Fonte: Próprios autores (2026).</p>
    </td>
    <td align="center" valign="top" width="50%">
      <p style="margin: 0 0 10px 0; font-size: 13px;">Figura 71 – Imagem do resultado após consulta SQL.</p>
      <img src="../assets/documentação/computação/consulta_sql/apos_terceira_consulta.png" style="width: 100%; max-height: 250px; object-fit: contain;">
      <p style="margin: 10px 0 0 0; font-size: 13px;">Fonte: Próprios autores (2026).</p>
    </td>
  </tr>
</table>

### 3.6.4.4. Consulta 4: Requisita pendências críticas e identificação de gargalos operacionais.

&ensp; Esta consulta atende ao módulo de gerenciamento de desempenho da fazenda no sistema PecSync, atuando sobre a tabela tarefas. O objetivo da query é extrair relatórios focados estritamente em gargalos sanitários e imunização do rebanho. Para isso, o comando filtra as tarefas cujos títulos façam referência direta a procedimentos de manejo biológico através do padrão de texto '%Vacinação%'. Visando isolar apenas o passivo de trabalho pendente, a regra de negócio determina, através de uma negação composta, que a tarefa NÃO pode estar com o seu ciclo de vida encerrado (status diferente de 'concluida' ou 'cancelada').

<div align="center">
  <sup> Quadro 44 – Lógica proposicional da consulta SQL de auditoria de tarefas por similaridade e negação de conclusão. </sup>
</div>

|Componente| Descrição |
| :---: | :--- |
| **Expressão SQL** | `SELECT id, titulo, prioridade, status_tarefa` <br> `FROM tarefas` <br> `WHERE titulo LIKE '%Vacinação%'` <br> `AND NOT (status_tarefa = 'concluida' OR status_tarefa = 'cancelada');` |
| **Proposições lógicas** | $A$: O atributo `titulo` possui padrão textual semelhante a '%Vacinação%'. <br> $B$: O atributo `status_tarefa` é igual a 'concluida'. <br> $C$: O atributo `status_tarefa` é igual a 'cancelada'. |
| **Expressão lógica proposicional** | $$A \land \neg (B \lor C)$$ |
| **Tabela verdade** | <table><thead><tr><th>$A$</th><th>$B$</th><th>$C$</th><th>$B \lor C$</th><th>$\neg (B \lor C)$</th><th>$A \land \neg (B \lor C)$</th></tr></thead><tbody><tr><td>V</td><td>V</td><td>V</td><td>V</td><td>F</td><td>F</td></tr><tr><td>V</td><td>V</td><td>F</td><td>V</td><td>F</td><td>F</td></tr><tr><td>V</td><td>F</td><td>V</td><td>V</td><td>F</td><td>F</td></tr><tr><td>V</td><td>F</td><td>F</td><td>F</td><td>V</td><td>V</td></tr><tr><td>F</td><td>V</td><td>V</td><td>V</td><td>F</td><td>F</td></tr><tr><td>F</td><td>V</td><td>F</td><td>V</td><td>F</td><td>F</td></tr><tr><td>F</td><td>F</td><td>V</td><td>V</td><td>F</td><td>F</td></tr><tr><td>F</td><td>F</td><td>F</td><td>F</td><td>V</td><td>F</td></tr></tbody></table> |

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div> 

&ensp; Nas interfaces de validação expostas, avalia-se o comportamento prático das regras sobre as linhas da tabela tarefas. A interface inicial expõe o histórico volumoso de programações agropecuárias, contendo registros de alimentação, transferências de lotes e vacinações em diversos estados de conclusão.

&ensp; Ao submeter a query refinada, verifica-se que o banco de dados realiza o isolamento exato dos agendamentos críticos de imunização que ainda demandam atenção operacional. A aplicação prática da negação sobre a disjunção dos estados finais impede com sucesso que dados históricos de tarefas resolvidas distorçam os indicadores de pendências em tempo real da propriedade.

<table>
  <tr>
    <td align="center" valign="top" width="50%">
      <p style="margin: 0 0 10px 0; font-size: 13px;">Figura 72 – Dados utilizados na consulta do banco de dados.</p>
      <img src="../assets/documentação/computação/consulta_sql/dados_quarta_consulta.png" style="width: 100%; max-height: 250px; object-fit: contain;" alt="Dados de consulta da quarta consulta sql">
      <p style="margin: 10px 0 0 0; font-size: 13px;">Fonte: Próprios autores (2026).</p>
    </td>
    <td align="center" valign="top" width="50%">
      <p style="margin: 0 0 10px 0; font-size: 13px;">Figura 73 – Imagem do resultado após consulta SQL.</p>
      <img src="../assets/documentação/computação/consulta_sql/apos_quarta_consulta.png" style="width: 100%; max-height: 250px; object-fit: contain;">
      <p style="margin: 10px 0 0 0; font-size: 13px;">Fonte: Próprios autores (2026).</p>
    </td>
  </tr>
</table>

### 3.6.4.5. Consulta 5: Solicita o balanço demográfico volumétrico e evolução biológica por retiro.

&ensp; Esta consulta atende ao módulo de painel de dados zootécnicos e inteligência de dados no sistema PecSync, atuando sobre as tabelas `retiros` e `registros_zootecnicos`. O objetivo da query é gerar um balanço demográfico volumétrico em tempo real por retiro para subsidiar as decisões do Gerente e do Supervisor. Diferente de uma contagem simples de linhas, esta instrução utiliza a função agregadora `SUM` combinada com expressões condicionais `CASE WHEN` para extrair e somar o valor contido no campo métrico quantidade de cada lote, calculando o volume real de animais nascidos, perdas por óbito e o saldo de crescimento líquido ($Nascimentos - Óbitos$). A regra de negócio determina duas camadas lógicas distintas: a filtragem de linhas do relatório final (cláusula `WHERE`) depende estritamente do estado do retiro; já a inclusão e o cálculo dos dados adjacentes na agregação (cláusula `ON` do `LEFT JOIN`) dependem do mapeamento biológico. 

| Componente | Descrição |
| :---: | :--- |
| **Expressão SQL** | `SELECT r.nome AS retiro,` <br> `COALESCE(SUM(CASE WHEN rz.tipo = 'nascimento' THEN rz.quantidade ELSE 0 END), 0) AS total_nascimentos,` <br> `COALESCE(SUM(CASE WHEN rz.tipo = 'obito' THEN rz.quantidade ELSE 0 END), 0) AS total_obitos,` <br> `COALESCE(SUM(CASE WHEN rz.tipo = 'nascimento' THEN rz.quantidade WHEN rz.tipo = 'obito' THEN -rz.quantidade ELSE 0 END), 0) AS saldo_crescimento_liquido` <br> `FROM retiros r` <br> `LEFT JOIN registros_zootecnicos rz ON rz.retiro_id = r.id` <br> `AND (rz.tipo = 'nascimento' OR rz.tipo = 'obito')` <br> `WHERE r.ativo = TRUE` <br> `GROUP BY r.nome` <br> `ORDER BY r.nome;` |
| **Proposições lógicas** | $A$: O retiro está ativo no sistema. <br> $B$: O tipo do evento zootécnico avaliado é nascimento. <br> $C$: O tipo do evento zootécnico avaliado é óbito. |
| **Expressão lógica proposicional** | Filtragem dos retiros exibidos no relatório: $$A$$<br> Inclusão dos eventos zootécnicos nos cálculos do `LEFT JOIN`:$$(B \lor C)$$ |
| **Tabela verdade** | <table><thead><tr><th>$A$</th><th>$B$</th><th>$C$</th><th>$B \lor C$</th><th>Retiro aparece no relatório?</th><th>Evento satisfaz o filtro do JOIN?</th></tr></thead><tbody><tr><td>F</td><td>F</td><td>F</td><td>F</td><td>F</td><td>F</td></tr><tr><td>F</td><td>F</td><td>V</td><td>V</td><td>F</td><td>V</td></tr><tr><td>F</td><td>V</td><td>F</td><td>V</td><td>F</td><td>V</td></tr><tr><td>F</td><td>V</td><td>V</td><td>V</td><td>F</td><td>V</td></tr><tr><td>V</td><td>F</td><td>F</td><td>F</td><td>V</td><td>F</td></tr><tr><td>V</td><td>F</td><td>V</td><td>V</td><td>V</td><td>V</td></tr><tr><td>V</td><td>V</td><td>F</td><td>V</td><td>V</td><td>V</td></tr><tr><td>V</td><td>V</td><td>V</td><td>V</td><td>V</td><td>V</td></tr></tbody></table> |


<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div> 


&ensp; Nas interfaces de validação expostas, avalia-se o comportamento prático das regras sobre as linhas das tabelas estruturadas de pecuária. A interface inicial expõe o histórico e cadastro de propriedades geográficas da BrPec Agropecuária, contendo registros de retiros operacionais ativos, inativos e seus respectivos lançamentos históricos de eventos zootécnicos. Ao submeter a query refinada, verifica-se que o banco de dados realiza o cruzamento preciso das entidades.

&ensp; O uso estratégico do operador `LEFT JOIN` em conjunto com a disjunção dos tipos de eventos (B ∨ C) permite separar duas decisões lógicas da consulta. A proposição A determina se o retiro aparece no relatório final, pois está na cláusula `WHERE`. Já a proposição composta (B ∨ C) determina se um registro zootécnico associado entra nos cálculos de nascimento, óbito e saldo líquido, pois está na cláusula `ON` do `LEFT JOIN`. Dessa forma, caso um retiro ativo não possua lançamentos biológicos correspondentes (A = V e B ∨ C = F), ele continua sendo exibido no relatório, enquanto as funções condicionais e o combinador `COALESCE` impedem a propagação de valores nulos, exibindo totais e saldo zerados (0) na interface da aplicação.

<table>
  <tr>
    <td align="center" valign="top" width="50%">
      <p style="margin: 0 0 10px 0; font-size: 13px;">Figura 74 – Dados utilizados na consulta do banco de dados.</p>
      <img src="../assets/documentação/computação/consulta_sql/dados_quinta_consulta.png" style="width: 100%;" alt="Dados de consulta da quinta consulta sql">
      <p style="margin: 10px 0 0 0; font-size: 13px;">Fonte: Próprios autores (2026).</p>
    </td>
    <td align="center" valign="top" width="50%">
      <p style="margin: 0 0 10px 0; font-size: 13px;">Figura 75 – Imagem do resultado após consulta SQL.</p>
      <img src="../assets/documentação/computação/consulta_sql/apos_quinta_consulta.png" style="width: 100%;">
      <p style="margin: 10px 0 0 0; font-size: 13px;">Fonte: Próprios autores (2026).</p>
    </td>
  </tr>
</table>

### 3.6.4.6. Síntese analítica da correlação lógico-relacional

&ensp; A análise sistemática das consultas operacionais do ecossistema PecSync evidencia que a álgebra booleana e a lógica proposicional não constituem apenas abstrações teóricas, mas sim os fundamentos matemáticos que governam a persistência e a manipulação de dados em ambientes estruturados. Cada instrução SQL executada, seja filtrando demandas de manutenção com restrições de pertinência (A ∧ (B ∨ C)), validando regras rígidas de exclusão temporal (A ∧ B), aplicando hierarquias de governança corporativa (¬D) ou isolando passivos sanitários através de leis de De Morgan (¬(B ∨ C)), traduz-se em uma árvore de decisão lógica determinística.

&ensp; Ademais, a modelagem da quinta consulta demonstrou que arquiteturas de bancos de dados relacionacionais existem uma interpretação sofisticada da lógica de predicados. O uso do operador `JOIN` provou que a avaliação de proposições pode ocorrer em camadas distintas e paralelas: enquanto cláusulas imperativas locais de filtragem delimitam o universo de registros principais expostos, os conectivos aplicados às restrições de junção condicional ditam o comportamento de expansão e agregação métrica.

&ensp; Conclui-se, portanto, que o mapeamento formal das regras de negócio em tabelas-verdade mitiga ambiguidades semânticas de desenvolvimento, assegura o cumprimento estrito dos requisitos de conformidade zootécnica da BrPec Agropecuária e garante a integridade lógica das interfaces dinâmicas apresentadas ao usuário final.

## 3.7. WebAPI e endpoints

&ensp; A documentação do PecSync foi desenvolvida através do Swagger, um conjunto de ferramentas para documentar APIs, utilizando os plugins `@fastify/swagger` e `@fastify/swagger-ui` integrados ao backend da aplicação. Essa escolha permitiu centralizar a descrição dos endpoints em uma interface própria de documentação, facilitando a consulta dos contratos HTTP implementados no sistema.

&ensp; Ao utilizar o Swagger para a documentação de APIs, a ferramenta renderiza o Swagger UI: uma interface web que permite visualizar, documentar e testar os endpoints de forma integrada. Nessa interface, cada endpoint apresenta informações como endereço, método HTTP, parâmetros esperados, estrutura do body, formatos de response e possíveis status codes retornados pela API. Dessa forma, a documentação da WebAPI funciona como referência técnica para o uso, teste e manutenção dos endpoints desenvolvidos.

&ensp; Para executar o projeto localmente, o fluxo inicia com o acesso à pasta `src`, por meio do comando `cd src`, seguido da instalação das dependências com `npm install`. Em seguida, é necessário configurar as variáveis sensíveis no arquivo `.env` e iniciar o servidor com `npm run dev`. Após a inicialização, a aplicação ficará disponível em `http://localhost:3000`, permitindo o envio de requisições por ferramentas como Postman ou Insomnia. Também é possível executar a suíte de testes com `npm run test` ou acessar a documentação pelo endpoint `http://localhost:3000/docs`.

&ensp; Com a implementação do mecanismo de autenticação via JWT, todas as rotas da WebAPI, com exceção de `POST /api/login` e `POST /api/refresh`, exigem a presença do cabeçalho `Authorization: Bearer <token>` nas requisições. O token de acesso é obtido na resposta de `POST /api/login` e deve ser incluído explicitamente em cada chamada subsequente ao realizar testes manuais com Postman ou Insomnia. Requisições enviadas sem o cabeçalho de autorização retornam o status `401 Unauthorized`.


&ensp; Abaixo, segue a representação da documentação do sistema PecSync gerada pelo Swagger.


<div align="center">
  <sup>Figura 76 – Documentação do sistema PecSync pelo Swagger.</sup>
  <img src="../assets/documentação/computação/swaggerDocs.png" width="100%" alt="Documentação da API PecSync no Swagger">
  <br>
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

&ensp; As requisições e respostas da API utilizam o formato `JSON`, permitindo uma comunicação padronizada entre cliente e servidor. As respostas retornam mensagens descritivas, dados da operação realizada e códigos HTTP adequados para indicar sucesso, erro de validação, falha de autenticação ou erro interno.

&ensp; A tabela abaixo resume os endpoints implementados na WebAPI do PecSync:

| Método | Endpoint | Descrição |
|---|---|---|
| POST | `/api/login` | Autentica o usuário |
| POST | `/api/refresh` | Renova o access token a partir do refresh token |
| POST | `/api/logout` | Encerra a sessão e invalida o refresh token |
| POST | `/api/cadastro` | Cadastra um novo usuário |
| GET | `/api/usuarios` | Lista usuários operacionais cadastrados |
| GET | `/api/retiros` | Lista retiros ativos cadastrados no sistema |
| GET | `/api/registros` | Lista registros zootécnicos |
| GET | `/api/registros/exportacao` | Exporta registros zootécnicos |
| GET | `/api/registros/:id` | Busca um registro pelo id |
| GET | `/api/registros/:id/detalhes` | Busca um registro com detalhes |
| POST | `/api/registros` | Cria um registro zootécnico |
| PUT | `/api/registros/:id` | Atualiza um registro zootécnico |
| DELETE | `/api/registros/:id` | Remove um registro zootécnico |
| POST | `/api/sync/deltas` | Sincroniza lote de registros offline |
| GET | `/api/tarefas` | Lista tarefas operacionais |
| POST | `/api/tarefas` | Cria uma tarefa operacional |
| PUT | `/api/tarefas/:id` | Atualiza uma tarefa operacional |
| DELETE | `/api/tarefas/:id` | Remove uma tarefa operacional |
| GET | `/api/chamados` | Lista chamados de manutenção |
| GET | `/api/chamados/:id` | Busca um chamado pelo id |
| POST | `/api/chamados` | Cria um chamado de manutenção |
| POST | `/api/chamados/anexos` | Cria um anexo vinculado a um chamado |
| PATCH | `/api/chamados/:id/status` | Atualiza o status de um chamado |
| PATCH | `/api/chamados/:id/prioridade` | Atualiza a prioridade de um chamado |
| DELETE | `/api/chamados/:id` | Remove um chamado de manutenção |
| POST | `/api/anexos/upload` | Faz upload de um arquivo de anexo |
| GET | `/api` | Retorna informações gerais da API |

&ensp; Além da documentação via Swagger, os endpoints também foram validados por testes automatizados com `Jest` e `Supertest`, garantindo que os contratos HTTP definidos na API retornem os status codes e estruturas de resposta esperados.

&ensp; Abaixo, segue a representação da suíte de testes do sistema PecSync pelo `Jest` e `Supertest`.

<div align="center">
  <sup>Figura 77 – Suíte de testes bem-sucedida.</sup>
  <br>
  <img src="../assets/documentação/computação/suiteTestes.png" width="70%" alt="Suíte de testes bem-sucedida.">
  <br>
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

&ensp; Por fim, a documentação do sistema e a validação automatizada dos endpoints contribuem diretamente para a confiabilidade do backend do PecSync. O uso do Swagger facilita a compreensão dos contratos da API, enquanto a suíte de testes com `Jest` e `Supertest` garante que as rotas implementadas mantenham o comportamento esperado durante a evolução do sistema.

### 3.7.1. PWA Offline-First (RF024 / RNF002)

&ensp; O capataz precisa registrar eventos zootécnicos (nascimento, óbito e transferência) em campo, onde a conexão com a internet costuma ser instável ou inexistente. Para atender ao RF024 e ao RNF002, o aplicativo mobile do capataz foi implementado como um **PWA (Progressive Web App) offline-first**, combinando Service Worker, fila local em IndexedDB e um endpoint de sincronização em lote no backend.

&ensp; A solução é composta por quatro componentes principais:

| Componente | Arquivo | Responsabilidade |
|---|---|---|
| Service Worker | `src/frontend/public/sw.js` | Cacheia o app shell do capataz, intercepta requisições e gerencia a fila offline em IndexedDB |
| Módulo de registro do SW | `src/frontend/public/js/pwa-capataz.js` | Registra o Service Worker, repassa o status da fila para a UI e dispara a sincronização |
| Frontend mobile | `src/frontend/public/js/mobile-app.js` | Exibe o status de conexão/sincronização e trata as respostas `202 { offline: true }` |
| Endpoint de sincronização | `src/backend/routes/sync.routes.ts`, `src/backend/services/sync.service.ts`, `src/backend/controllers/sync.controller.ts` | `POST /api/sync/deltas` - recebe o lote de registros pendentes e os persiste de forma idempotente |

&ensp; O fluxo abaixo resume o ciclo offline → online de um registro zootécnico:

<div align="center">
  <sup>Figura 78 – Fluxo offline-first do PWA do capataz.</sup>
  <img src="../assets/documentação/computação/pwaFluxoOffline.png" width="100%" alt="Fluxo offline-first do PWA do capataz">
  <br>
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

&ensp; O contrato do endpoint de sincronização é:

```
POST /api/sync/deltas
Body: { eventos: EventoSync[] }   // cada evento segue o mesmo oneOf de POST /api/registros
                                    // (nascimento / óbito / transferência), com client_uuid obrigatório
200: { accepted: number, skipped: number, accepted_uuids: string[] }
400: { erro: string }             // payload inválido ou violação de regra de negócio
503: { erro: string }             // banco de dados indisponível
```

&ensp; As principais decisões de design adotadas foram:

- **Idempotência via `client_uuid`** - o identificador é gerado no cliente (UUID v4) e persistido como coluna `UUID UNIQUE` em `registros_zootecnicos` (`database_scripts/migration.sql`), com índice parcial para consultas. Isso permite reenviar o lote inteiro com segurança: duplicatas retornam como `skipped` em vez de erro.
- **Sem transação única para o lote** - `SyncService.processarDeltas` itera os eventos chamando `RegistrosService.criarRegistroZootecnico` individualmente, de modo que falhas isoladas não revertem o lote inteiro.
- **Sem autenticação JWT** - o endpoint `/api/sync/deltas` segue o mesmo padrão dos demais endpoints do PecSync, que não utilizam JWT.
- **`manifest.json`** - define `start_url: /app/mobile/capataz`, `display: standalone` e ícones 192x192/512x512 com `purpose: any maskable`, permitindo a instalação do app no dispositivo do capataz.
- **App shell (`SHELL_ASSETS`)** - o cache do Service Worker (`CACHE_NAME = pecsync-v2`) cobre as páginas do capataz (manejo, tarefas, perfil), login, estilos, scripts e ícones, usando `Promise.allSettled` no `install` para tolerar assets ausentes. No `activate`, caches com nome diferente do atual são removidos.

&ensp; Dessa forma, o PWA garante que o capataz consiga registrar eventos zootécnicos mesmo sem conexão, com a sincronização ocorrendo de forma manual via botão "sincronizar" assim que o sinal retorna, sem risco de duplicação de dados no backend através da lógica de idempotência.


## 3.8. Matriz de Rastreabilidade (RTM) 

&ensp; A matriz a seguir apresenta a relação entre as personas, os requisitos funcionais, as regras de negócio, os endpoints implementados e os testes realizados no backend. Os casos de teste identificados de CT01 a CT33 orientam a validação manual dos contratos HTTP da API na ferramenta `Postman`. As evidências disponíveis podem ser verificadas diretamente na pasta `assets/documentação/computação/casos_testes`, a fim de permitir melhor visualização, em que cada imagem está nomeada conforme o respectivo caso de teste.

<div align="center">
  <sup>Quadro 45 – Matriz de rastreabilidade.</sup>
</div>

| Persona | RF | RN | Endpoint | Tela | Teste | Evidência |
|---------|----|----|----------|------|-------|-----------|
| Rafael Lopes (Gerente), Maurício Gomes (Supervisor) e Antônio Oliveira (Time de Infraestrutura) | RF001, RF003 | RN01, RN17 | `POST /api/login` | Login | CT01 - autenticação com credenciais válidas, retorno de accessToken JWT e nível/permissões | <img src="../assets/documentação/computação/casos_testes/ct01.png" width="6500" alt="Evidência do CT01 no Postman"> |
| José Silva (Capataz) | RF002, RF003 | RN02 | `POST /api/login` | Acesso do Capataz | CT02 - acesso do Capataz vinculado a retiro | <img src="../assets/documentação/computação/casos_testes/ct02.png" width="6500" alt="Evidência do CT02 no Postman"> |
| Rafael Lopes (Gerente), Maurício Gomes (Supervisor) e Antônio Oliveira (Time de Infraestrutura) | RF001 | RN01, RN02, RN03 | `POST /api/cadastro` | Cadastro administrativo de usuários | CT03 - cadastro de usuário e bloqueio de credencial duplicada | <img src="../assets/documentação/computação/casos_testes/ct03.png" width="6500" alt="Evidência do CT03 no Postman"> |
| Maurício Gomes (Supervisor) e Rafael Lopes (Gerente) | RF004 | RN04, RN05 | `POST /api/tarefas` | Designar tarefas | CT04 - criação de tarefa com campos obrigatórios | <img src="../assets/documentação/computação/casos_testes/ct04.png" width="6500" alt="Evidência do CT04 no Postman"> |
| Maurício Gomes (Supervisor) e Rafael Lopes (Gerente) | RF005 | RN05 | `GET /api/tarefas` | Listagem de tarefas | CT05 - listagem de todas as tarefas | <img src="../assets/documentação/computação/casos_testes/ct05.png" width="6500" alt="Evidência do CT05 no Postman"> |
| Maurício Gomes (Supervisor) e Rafael Lopes (Gerente) | RF011 | RN05 | `GET /api/tarefas?retiro_id={id}` e `GET /api/tarefas?data_tarefa={data}` | Filtros de tarefas | CT06 - filtragem de tarefas por retiro e por data | <img src="../assets/documentação/computação/casos_testes/ct06.png" width="6500" alt="Evidência do CT06 no Postman"> |
| Maurício Gomes (Supervisor) e Rafael Lopes (Gerente) | RF004 | RN04, RN05 | `PUT /api/tarefas/{id}` | Manutenção de tarefas | CT07 - atualização de tarefa | <img src="../assets/documentação/computação/casos_testes/ct07.png" width="6500" alt="Evidência do CT07 no Postman"> |
| Maurício Gomes (Supervisor) e Rafael Lopes (Gerente) | RF004 | RN05 | `DELETE /api/tarefas/{id}` | Manutenção de tarefas | CT08 - exclusão de tarefa | <img src="../assets/documentação/computação/casos_testes/ct08.png" width="6500" alt="Evidência do CT08 no Postman"> |
| José Silva (Capataz) | RF010, RF014 | RN13, RN14, RN15 | `POST /api/registros` | Registro de nascimento | CT09 - criação de registro de nascimento | <img src="../assets/documentação/computação/casos_testes/ct09.png" width="6500" alt="Evidência do CT09 no Postman"> |
| José Silva (Capataz) | RF010, RF014 | RN06, RN13, RN14, RN15 | `POST /api/registros` | Registro de óbito | CT10 - criação de registro de óbito e validação de observação | <img src="../assets/documentação/computação/casos_testes/ct10.png" width="6500" alt="Evidência do CT10 no Postman"> |
| José Silva (Capataz) | RF010 | RN08, RN13, RN14, RN15 | `POST /api/registros` | Registro de transferência | CT11 - criação de transferência entre retiros distintos | <img src="../assets/documentação/computação/casos_testes/ct11.png" width="6500" alt="Evidência do CT11 no Postman"> |
| José Silva (Capataz) | RF006 | RN06, RN08, RN14, RN19, RN20 | `PUT /api/registros/{id}` | Histórico de registros | CT12 - atualização de registro zootécnico | <img src="../assets/documentação/computação/casos_testes/ct12.png" width="6500" alt="Evidência do CT12 no Postman"> |
| José Silva (Capataz) | RF006 | RN19, RN20 | `DELETE /api/registros/{id}` | Histórico de registros | CT13 - exclusão de registro zootécnico | <img src="../assets/documentação/computação/casos_testes/ct13.png" width="6500" alt="Evidência do CT13 no Postman"> |
| José Silva (Capataz), Maurício Gomes (Supervisor) e Rafael Lopes (Gerente) | RF015 | RN09 | `POST /api/chamados` | Abertura de chamado | CT14 - criação de chamado de manutenção | <img src="../assets/documentação/computação/casos_testes/ct14.png" width="6500" alt="Evidência do CT14 no Postman"> |
| José Silva (Capataz), Maurício Gomes (Supervisor) e Rafael Lopes (Gerente) | RF016 | RN18 | `POST /api/chamados/anexos` | Anexos do chamado | CT15 - vínculo de anexo a chamado existente | <img src="../assets/documentação/computação/casos_testes/ct15.png" width="6500" alt="Evidência do CT15 no Postman"> |
| Antônio Oliveira (Time de Infraestrutura) | RF017, RF023 | RN10 | `GET /api/chamados?usuario_id={id}` | Lista de chamados | CT16 - listagem de chamados filtrada por status e ordenada por prioridade | <img src="../assets/documentação/computação/casos_testes/ct16.png" width="6500" alt="Evidência do CT16 no Postman"> |
| Antônio Oliveira (Time de Infraestrutura) | RF018 | RN10 | `GET /api/chamados/{id}?usuario_id={id}` | Detalhes do chamado | CT17 - consulta de detalhes do chamado com anexos | <img src="../assets/documentação/computação/casos_testes/ct17.png" width="6500" alt="Evidência do CT17 no Postman"> |
| Antônio Oliveira (Time de Infraestrutura) | RF019 | RN10 | `PATCH /api/chamados/{id}/status` | Gestão de chamados | CT18 - alteração de status do chamado | <img src="../assets/documentação/computação/casos_testes/ct18.png" width="6500" alt="Evidência do CT18 no Postman"> |
| Antônio Oliveira (Time de Infraestrutura) | RF022, RF023 | RN10 | `PATCH /api/chamados/{id}/prioridade` | Gestão de chamados | CT19 - atualização de prioridade do chamado | <img src="../assets/documentação/computação/casos_testes/ct19.png" width="6500" alt="Evidência do CT19 no Postman"> |
| Maurício Gomes (Supervisor) e Rafael Lopes (Gerente) | RF021 | RN07, RN11 | `GET /api/registros` | Histórico de registros | CT20 - listagem geral de registros zootécnicos com retorno 200 | <img src="../assets/documentação/computação/casos_testes/ct20.png" width="6500" alt="Evidência do CT20 no Postman"> |
| Maurício Gomes (Supervisor) e Rafael Lopes (Gerente) | RF021 | RN07, RN11 | `GET /api/registros` | Histórico de registros | CT21 - listagem filtrada por período com retorno dos registros correspondentes | Testes feitos na spec de testes de integração |
| Maurício Gomes (Supervisor) e Rafael Lopes (Gerente) | RF021 | RN07 | `GET /api/registros/{id}` | Histórico de registros | CT22 - consulta de registro existente por ID com retorno 200 | Testes feitos na spec de testes de integração |
| Maurício Gomes (Supervisor) e Rafael Lopes (Gerente) | RF021 | RN07 | `GET /api/registros/{id}` | Histórico de registros | CT23 - consulta de registro inexistente com retorno de erro | Testes feitos na spec de testes de integração |
| José Silva (Capataz), Maurício Gomes (Supervisor) e Rafael Lopes (Gerente) | RF014, RF021 | RN06, RN07 | `GET /api/registros/{id}/detalhes` | Histórico de registros | CT24 - consulta de registro detalhado com detalhe específico e anexos | Testes feitos na spec de testes de integração |
| José Silva (Capataz), Maurício Gomes (Supervisor) e Rafael Lopes (Gerente) | RF014, RF021 | RN06, RN07 | `GET /api/registros/{id}/detalhes` | Histórico de registros | CT25 - consulta de detalhe para registro inexistente com retorno de erro | Testes feitos na spec de testes de integração |
| Maurício Gomes (Supervisor) e Rafael Lopes (Gerente) | RF008 | RN11, RN12 | `GET /api/registros/exportacao` | Relatórios de eventos | CT26 - exportação CSV por usuário autorizado | Testes feitos na spec de testes de integração |
| Maurício Gomes (Supervisor) e Rafael Lopes (Gerente) | RF008 | RN11, RN12 | `GET /api/registros/exportacao` | Relatórios de eventos | CT27 - bloqueio de exportação com intervalo inválido ou usuário sem permissão | Testes feitos na spec de testes de integração |
| José Silva (Capataz), Maurício Gomes (Supervisor), Rafael Lopes (Gerente) e Antônio Oliveira (Time de Infraestrutura) | RF014, RF016 | RN06, RN18 | `POST /api/anexos/upload` | Evidências e anexos | CT28 - upload válido de mídia em base64 com retorno dos metadados | Testes feitos na spec de testes de integração |
| José Silva (Capataz), Maurício Gomes (Supervisor), Rafael Lopes (Gerente) e Antônio Oliveira (Time de Infraestrutura) | RF014, RF016 | RN06, RN18 | `POST /api/anexos/upload` | Evidências e anexos | CT29 - rejeição de arquivo inválido ou acima do limite permitido | Testes feitos na spec de testes de integração |
| José Silva (Capataz) | RF024 | RN16 | `POST /api/sync/deltas` | Sincronização offline | CT30 - sincronização de lote offline com registros aceitos e reenvio de `client_uuid` duplicado ignorado sem duplicação | Testes feitos na spec de testes de integração |
| José Silva (Capataz), Maurício Gomes (Supervisor), Rafael Lopes (Gerente) e Antônio Oliveira (Time de Infraestrutura) | RF001 | RN01, RN17 | `POST /api/refresh` | Sessão autenticada | CT31 - renovação de access token com refresh token válido em cookie HttpOnly | Testes feitos na spec de testes de integração |
| José Silva (Capataz), Maurício Gomes (Supervisor), Rafael Lopes (Gerente) e Antônio Oliveira (Time de Infraestrutura) | RF001 | RN01, RN17 | `POST /api/logout` | Sessão autenticada | CT32 - encerramento de sessão com invalidação e limpeza do cookie de refresh token | Testes feitos na spec de testes de integração |
| José Silva (Capataz), Maurício Gomes (Supervisor) e Rafael Lopes (Gerente) | RF015 | RN09 | `DELETE /api/chamados/:id` | Gestão de chamados | CT33 - remoção de chamado pelo usuário que o abriu, com rejeição para solicitantes distintos | Testes feitos na spec de testes de integração |

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

&ensp; Por fim, a matriz de rastreabilidade contribui para o desenvolvimento do projeto ao demonstrar a relação entre personas, requisitos, regras de negócio, endpoints e evidências de teste. Dessa forma, ela facilita o acompanhamento da implementação, apoia a validação das funcionalidades entregues e reduz o risco de desalinhamento entre o que foi planejado, desenvolvido e testado no backend.

# <a name="c4"></a>4. Desenvolvimento da Aplicação Web

## 4.1. Relatório de desenvolvimento da primeira versão da aplicação web

### 4.1.1. Visão geral da primeira versão da aplicação

&ensp; A primeira versão da aplicação web do PecSync concentrou-se na consolidação da base técnica necessária para sustentar os principais fluxos operacionais do sistema. Nesta etapa, o desenvolvimento priorizou a estruturação do backend, a organização das camadas da aplicação, a conexão com o banco de dados, a implementação inicial dos endpoints e a criação de testes automatizados para validar os comportamentos esperados da API.

&ensp; A aplicação foi estruturada com Node.js, TypeScript e Fastify, utilizando PostgreSQL/Supabase como base de persistência dos dados. A organização do código seguiu uma separação em camadas, contemplando arquivos de configuração, rotas, controllers, services, repositories, models e conexão com o banco. Essa divisão foi adotada para tornar o projeto mais organizado, facilitar a manutenção do código e permitir a evolução gradual das funcionalidades nas próximas versões da aplicação.

&ensp; A primeira versão também contou com o desenvolvimento do protótipo de alta fidelidade no Figma, contemplando telas navegáveis para os principais fluxos previstos da aplicação. Esse protótipo permite validar a organização visual, a sequência de navegação e a experiência esperada para os perfis de usuário contemplados no sistema. Entretanto, nesta versão, as telas ainda não estão integradas ao backend implementado, de modo que o consumo real dos endpoints será consolidado na próxima versão da aplicação.

&ensp; Também foram incorporados mecanismos de documentação e validação técnica, incluindo a documentação dos contratos da API por meio do Swagger e a criação de testes automatizados com Jest e Supertest. Esses recursos contribuem para verificar o funcionamento dos endpoints, reduzir inconsistências durante a evolução do sistema e registrar, de forma rastreável, o comportamento esperado da primeira versão da aplicação.

### 4.1.2. O que foi implementado
 
&ensp; O backend da primeira versão foi desenvolvido como a camada responsável pelo processamento das requisições, pela aplicação das regras de negócio e pela comunicação com o banco de dados. A implementação utilizou Node.js, TypeScript, Fastify e PostgreSQL/Supabase, permitindo a criação de uma WebAPI organizada para atender aos fluxos centrais do PecSync.

&ensp; A estrutura do projeto foi organizada a partir da separação de responsabilidades entre configuração da aplicação, inicialização do servidor, definição de rotas, tratamento das requisições, regras de negócio, persistência dos dados e testes automatizados. Essa organização foi aplicada por meio das camadas de controllers, services, repositories e models, além da configuração de conexão com o banco de dados.
 
&ensp; Na primeira versão, foram implementados endpoints relacionados à autenticação, aos registros zootécnicos, às tarefas operacionais e aos chamados de manutenção. A documentação dos contratos da API foi disponibilizada por meio do Swagger, acessível pela rota `/docs`, centralizando a descrição das requisições, respostas esperadas e possíveis códigos de retorno.
 
<div align="center">
  <sup>Quadro 46 – Endpoints implementados na primeira versão da aplicação</sup>
</div>

| Módulo | Endpoints implementados | Finalidade |
|---|---|---|
| Autenticação | `POST /api/login`, `POST /api/cadastro` | Identificar usuários e cadastrar perfis operacionais do sistema. |
| Registros zootécnicos | `POST /api/registros`, `PUT /api/registros/:id`, `DELETE /api/registros/:id` | Registrar, atualizar e remover movimentações zootécnicas. |
| Tarefas operacionais | `POST /api/tarefas`, `GET /api/tarefas`, `PUT /api/tarefas/:id`, `DELETE /api/tarefas/:id` | Criar, consultar, atualizar e excluir tarefas associadas à operação. |
| Chamados de manutenção | `POST /api/chamados`, `POST /api/chamados/anexos`, `GET /api/chamados`, `GET /api/chamados/:id`, `PATCH /api/chamados/:id/status`, `PATCH /api/chamados/:id/prioridade` | Abrir, consultar e atualizar chamados de manutenção e seus anexos. |

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

&ensp; Os registros zootécnicos contemplam os tipos nascimento, óbito e transferência, com validações específicas para campos obrigatórios, quantidade, datas e regras de movimentação entre retiros. Os chamados de manutenção incluem controle de prioridade, status e vínculo de anexos, enquanto as tarefas operacionais contemplam criação, consulta, atualização e exclusão de atividades. Dessa forma, a primeira versão estabelece uma base funcional para os principais fluxos previstos na aplicação.
 
&ensp; Também foram implementados testes automatizados com Jest e Supertest para validar o comportamento dos endpoints e das principais regras de negócio. Os testes foram organizados por domínio funcional, abrangendo autenticação, registros zootécnicos, tarefas e chamados de manutenção. A apresentação detalhada dos cenários testados, resultados e evidências deve ser concentrada no relatório de testes automatizados, evitando a inserção de blocos extensos de código nesta seção.
 
&ensp; A seguir, são sintetizados os principais arquivos de testes implementados:

| Arquivo de teste | Escopo validado |
|---|---|
| `src/tests/autenticacao.spec.ts` | Login, cadastro, validação de credenciais, perfis de usuário e usuário inativo. |
| `src/tests/registros.spec.ts` | Criação, atualização e exclusão de registros zootécnicos, incluindo regras de nascimento, óbito e transferência. |
| `src/tests/tarefas.spec.ts` | Criação, consulta, atualização e exclusão de tarefas operacionais. |
| `src/tests/chamados.spec.ts` | Abertura, consulta, atualização de prioridade, atualização de status e vínculo de anexos em chamados de manutenção. |

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

### 4.1.3. O que não foi concluído
 
&ensp; Embora o protótipo de alta fidelidade já permita a navegação pelos principais fluxos da aplicação, o front-end ainda não foi implementado no repositório como uma aplicação funcional integrada ao backend. Dessa forma, a primeira versão contempla a validação visual e navegacional por meio do Figma, mas ainda não realiza o consumo real dos endpoints implementados.

### 4.1.4. Dificuldades técnicas enfrentadas
 
&ensp; As principais dificuldades enfrentadas foram a definição da linguagem a ser utilizada no projeto, entre JavaScript e TypeScript, e a troca do framework Express pelo Fastify. A migração para TypeScript gerou retrabalho nos arquivos já escritos, enquanto a adoção do Fastify exigiu o aprendizado de uma nova API baseada em plugins, diferente do modelo de middlewares lineares do Express, demandando tempo adicional.
 
&ensp; A configuração do ambiente de testes em TypeScript com Jest, Supertest e banco de dados real também exigiu ajustes no `package.json`, no `tsconfig` e nos scripts de teste. Além disso, a adoção do Supabase/PostgreSQL trouxe necessidades adicionais de configuração de conexão, adaptação dos repositórios para trabalhar com o pool `pg` e configuração de variáveis de ambiente específicas para testes.

### 4.1.5. Próximos passos para a próxima versão da aplicação
 
&ensp; A próxima versão da aplicação será direcionada à integração entre a interface navegável e os serviços já implementados no backend, além do refinamento da documentação técnica e da ampliação das evidências de teste. As próximas etapas de desenvolvimento serão focadas nos seguintes pontos:
 
- Implementar o front-end no repositório a partir do protótipo de alta fidelidade navegável no Figma.
- Integrar o front-end ao backend, incluindo o consumo dos endpoints de autenticação, registros zootécnicos, tarefas operacionais e chamados de manutenção.
- Adotar a estratégia de PWA na próxima versão da aplicação, contemplando manifesto, service worker e comportamento offline quando aplicável.
- Implementar autorização de rotas e proteção com tokens ou sessão, garantindo que apenas perfis autorizados acessem operações específicas.
- Refinar o backend aplicando boas práticas de organização, desacoplamento e padronização das respostas da API.
- Consolidar o relatório de testes automatizados, apresentando cenários, resultados e evidências na seção específica de testes.
- Adicionar endpoints de exportação de dados, além de implementar filtros para consultas de situações específicas validadas com o parceiro.


## 4.2. Segunda versão da aplicação web

### 4.2.1. Visão geral da segunda versão da aplicação

&ensp;A segunda versão do PecSync marcou a transição de uma base técnica validada para um sistema integrado e operacional. O foco desta sprint foi transformar os endpoints e protótipos navegáveis da versão anterior em uma aplicação funcional, com interfaces reais consumindo serviços reais, de forma que os principais perfis de uso, capataz, time de infraestrutura, supervisor e gerente, passassem a operar dentro do repositório com fluxos completos.

&ensp;A decisão de priorizar a integração front-end e backend nesta etapa foi motivada pela necessidade de validar o sistema de ponta a ponta antes de avançar para os mecanismos de segurança e os testes em campo. Paralelamente, a adoção da estratégia de PWA foi antecipada para esta sprint por ser um requisito central da operação nos retiros da BrPec, onde a conectividade é limitada e o uso em dispositivos móveis é predominante.

### 4.2.2. O que foi implementado

&ensp;A segunda versão consolidou a camada de front-end como aplicação funcional integrada ao backend, encerrando a lacuna identificada na versão anterior. Fluxos antes representados apenas no protótipo passaram a funcionar dentro do repositório, incluindo visualização e gerenciamento de tarefas, registro de manejo, histórico de registros, abertura de chamados e acompanhamento pela infraestrutura.

&ensp;A interface foi desenvolvida a partir do protótipo de alta fidelidade e passou a consumir os endpoints de autenticação, registros zootécnicos, tarefas operacionais e chamados de manutenção implementados na sprint anterior. Entre as melhorias de usabilidade, destacam-se o agrupamento de tarefas por "Hoje, Atrasadas, Próximas e Concluídas", a confirmação antes de marcar ou reabrir uma tarefa, a visualização detalhada ao toque e o painel de detalhes no histórico de registros, exibindo resumo, dados do evento e evidências anexadas.

&ensp;A estratégia de PWA foi adotada, contemplando a configuração do manifesto, a implementação do service worker e o comportamento offline com sincronização posterior, permitindo o uso da aplicação em condições de conectividade limitada, característica central para a operação nos retiros da BrPec. A adoção dessa estratégia demandou adaptações na base de código existente, que foram superadas ao longo da sprint.

&ensp;No backend, foram aplicadas boas práticas de organização e desacoplamento, com padronização das respostas da API. Foram adicionados endpoints de exportação de dados em formato CSV/Excel (`/api/registros/exportacao`) e o endpoint de sincronização offline (`/api/sync/deltas`), responsável por consolidar ações pendentes realizadas sem conectividade. Também foram implementados filtros para consultas de situações específicas, validados junto ao parceiro.

&ensp;O relatório de testes automatizados foi consolidado, com cobertura de 101 cenários organizados por domínio funcional, autenticação, tarefas, registros zootécnicos, chamados, anexos, exportação e sincronização, apresentando os resultados obtidos e as evidências de execução, complementando a documentação técnica da aplicação.

### 4.2.3. O que não foi concluído

&ensp;A implementação de autenticação baseada em JWT e a autorização de rotas com tokens ou sessão não foram concluídas nesta versão. Essa decisão foi consciente: priorizou-se a integração funcional dos fluxos operacionais para permitir validação com o parceiro antes de endurecer a camada de segurança. A geração e validação de tokens no login, o logout seguro, a renovação de sessão via refresh token e a restrição de operações por perfil autorizado foram consolidados na segunda versão da aplicação, conforme detalhado na seção 3.7.

&ensp;A edição e exclusão de registros pelo Capataz dentro do período permitido também não foram finalizadas na experiência mobile nesta versão. Por fim, a validação da interface por meio de testes de usabilidade com usuários reais foi conduzida na etapa final do projeto, com os resultados documentados na seção 5.2.

### 4.2.4. Dificuldades técnicas enfrentadas

&ensp;Entre as principais dificuldades técnicas desta sprint, destacam-se os desafios relacionados à adoção da estratégia de PWA e à integração entre front-end e backend.

&ensp;A implementação do PWA apresentou desafios específicos relacionados à reestruturação do código da aplicação, que já se encontrava em estágio avançado de desenvolvimento. Adaptar uma base de código quase finalizada para suportar a arquitetura de PWA, incluindo o registro e o ciclo de vida do service worker, a configuração correta do manifesto e o comportamento offline com sincronização posterior, exigiu refatorações que impactaram o fluxo de trabalho previsto para a sprint.

&ensp;A conexão do front-end com o manifesto do PWA apresentou inconsistências que foram identificadas e corrigidas ao longo do desenvolvimento. Por fim, a necessidade de servir a aplicação sob HTTPS para que os recursos de PWA funcionassem corretamente, em especial o service worker, que é bloqueado em contextos não seguros, demandou a configuração de certificados e a adequação do ambiente de desenvolvimento e homologação para suportar conexões seguras.

&ensp;Na integração entre front-end e backend, surgiram divergências entre o contrato esperado pela interface e o formato efetivamente retornado pelos endpoints, exigindo ajustes iterativos em ambas as camadas. 


### 4.2.5. Próximos passos para a próxima versão da aplicação

&ensp;A próxima versão será direcionada à finalização dos mecanismos de segurança e ao refinamento da experiência de uso em campo. As etapas previstas são:

- Implementar autenticação baseada em JWT, contemplando a geração e validação de tokens no login e a invalidação de sessão no logout.
- Implementar autorização de rotas com proteção por token, garantindo que apenas perfis autorizados acessem operações específicas da API.
- Validar o comportamento offline em dispositivos móveis nas condições reais de conectividade dos retiros, verificando a sincronização de dados após o restabelecimento da conexão em ambiente de uso efetivo.
- Refinar a experiência de edição e exclusão de registros pelo Capataz na interface mobile.
- Realizar testes de usabilidade com usuários reais e ajustar a interface a partir dos feedbacks coletados junto ao parceiro BrPec.

## 4.3. Versão final da aplicação web 

### 4.3.1. Visão geral da versão final da aplicação

&ensp; A versão final da PecSync marcou a consolidação de todos os fluxos operacionais em uma aplicação completa, segura e refinada. O foco desta sprint foi encerrar as pendências técnicas da versão anterior, em especial a camada de autenticação e autorização, validar a experiência de uso com usuários reais por meio de testes de usabilidade com 11 participantes e incorporar os ajustes de interface identificados ao longo do desenvolvimento. Com isso, a aplicação passou a operar com controle de acesso por perfil, comportamento offline validado em dispositivos móveis e uma interface alinhada ao feedback coletado nos testes de usabilidade.


### 4.3.2. O que foi implementado

&ensp; A autenticação baseada em JWT foi concluída, contemplando a geração e validação de tokens no login e a invalidação de sessão no logout. A autorização de rotas com proteção por token foi aplicada em toda a API, garantindo que apenas perfis autorizados acessem operações específicas, encerrando a principal pendência técnica da versão anterior.

&ensp; O comportamento offline foi validado em dispositivos móveis nas condições reais de conectividade, verificando a sincronização de dados após o restabelecimento da conexão em ambiente de uso efetivo. A experiência de edição e exclusão de registros pelo capataz na interface mobile foi refinada e entregue, completando o fluxo de manejo do rebanho de ponta a ponta no dispositivo.

&ensp; Foram realizados testes de usabilidade com 11 usuários reais, cujos feedbacks orientaram ajustes de interface incorporados ainda nesta sprint. Entre as melhorias implementadas, destacam-se a remoção do bloco de confirmação da função do usuário no login, a logo da PecSync tornada clicável em todas as interfaces com retorno à home page, o aprimoramento da aba de manejo com ícones maiores e espaçamento padronizado, a substituição do símbolo de óbito para evitar confusão com o ícone do PIX, a paginação do histórico de registros, a padronização das caixas de texto para o rótulo "observação", a correção da ordem de seleção ao atribuir tarefas alterada de capataz → retiro para retiro → capataz, a substituição da aba "Perfil" pela aba "Chamados" na interface do capataz, a adição de asterisco (*) nos campos obrigatórios dos formulários, a conversão do campo de motivo de óbito para checklist, a unificação das caixas de texto no formulário de morte, a remoção do campo de status ao criar tarefas, a revisão da navegação das interfaces de supervisor e gerente com adição de ícones e elementos visuais, os filtros de exportação ampliados com seleção por retiro e atalhos de período como "últimos 7 dias" e "últimos 30 dias", a remoção de ícones superiores nas interfaces administrativas e a correção do fechamento da aba de detalhes de tarefa ao arrastar para baixo. Nos registros zootécnicos, os campos de retiro de origem e destino passaram a ser exibidos corretamente ao selecionar transferência interna, os termos "movimentação" e "óbito" foram padronizados para "transferência" e "morte" e foi implementada a possibilidade de registrar mais de uma categoria de gado com suas respectivas quantidades em um mesmo registro.

### 4.3.3. O que não foi concluído

&ensp; Todas as pendências registradas na versão anterior foram endereçadas e entregues nesta sprint, não havendo itens remanescentes em aberto. A aplicação é entregue em sua versão final com todos os fluxos operacionais funcionais, a camada de segurança implementada e a interface refinada com base no feedback dos testes de usabilidade.

### 4.3.4. Dificuldades técnicas enfrentadas

&ensp; As principais dificuldades técnicas desta sprint concentraram-se em duas frentes: responsividade e integração da autenticação com o mecanismo offline do PWA.

&ensp; Na frente de responsividade, a adequação das interfaces para diferentes dispositivos exigiu um esforço significativo de refatoração. Como o desenvolvimento inicial priorizou a versão desktop, a conversão para um layout responsivo mobile demandou revisões estruturais nas telas, ajustando proporções, espaçamentos e comportamentos de navegação para garantir usabilidade adequada em telas menores.

&ensp; Na frente de autenticação, a principal complexidade esteve na integração do JWT com o funcionamento offline do PWA. Como o service worker opera de forma assíncrona e intercepta requisições antes que a aplicação esteja completamente carregada, garantir que os tokens fossem armazenados, recuperados e anexados corretamente às rotas protegidas do frontend, inclusive em cenários sem conexão, exigiu atenção especial ao ciclo de vida do token e à estratégia de persistência adotada.

### 4.3.5. Próximos passos

&ensp; As evoluções naturais da solução a partir desta versão estão detalhadas na seção 7.4, que apresenta os planos de trabalhos futuros organizados em cinco frentes: segurança avançada, com a adoção de refresh tokens e controle de sessões simultâneas; otimização de desempenho, com paginação server-side e estratégias de cache; atualização contínua de dependências e refatoração do código; ampliação da cobertura de testes com cenários end-to-end; e expansão funcional da plataforma para a área agrícola da BrPec. 


# <a name="c5"></a>5. Testes

## 5.1. Relatório de testes de integração de endpoints automatizados (sprint 4)

&ensp; A suíte de testes automatizados do PecSync foi estruturada em torno de três frentes complementares, detalhadas nas subseções seguintes desta seção. A subseção 5.1.1 apresenta a estratégia geral adotada: a separação de responsabilidades por camada, Service como unidade isolada de regras de negócio, Controller como ponto de integração ponta a ponta, Repository apenas quando há lógica de consulta não trivial e o padrão AAA seguido em todos os casos e os mecanismos que garantem o determinismo da execução.

&ensp; A subseção 5.1.2 detalha os testes unitários de Service (caixa-branca), responsáveis por validar isoladamente cada Regra de Negócio (RN) com cobertura mínima de 80%, com destaque analítico para os cinco casos de maior criticidade. Já a subseção 5.1.3 cobre os testes de integração de endpoints (caixa-preta), que verificam via Supertest o contrato observável da API (Status HTTP, estrutura de resposta e persistência) para os quatro cenários-chave de sucesso, falha de validação, violação de regra de negócio e recurso não encontrado.

&ensp; A subseção 5.1.4 apresenta, como complemento opcional ao critério mínimo do artefato, a suíte de testes de sincronização do mecanismo offline-first do PWA, reforçando a robustez da camada de persistência distribuída. Por fim, a subseção 5.1.5 reúne as evidências de execução, incluindo o output completo do Jest, o relatório de cobertura por camada e o mapeamento de rastreabilidade entre casos de teste (CT), regras de negócio (RN) e requisitos funcionais (RF).

### 5.1.1. Estratégia de Testes

&ensp; A estratégia de testes automatizados do PecSync foi desenhada a partir de dois princípios: isolar responsabilidades por camada e priorizar a cobertura dos pontos de maior risco do sistema. O resultado é uma suíte dividida em camadas complementares, onde cada nível tem escopo, ferramenta e critério de aprovação bem definidos.

#### Separação por Camada

- **Service (Caixa-Branca com banco de teste):** Os serviços são instanciados com seus repositórios reais e acessam o PostgreSQL de teste por meio do pool compartilhado da aplicação. O isolamento é obtido por `TRUNCATE ... CASCADE` e inserção de massa mínima no `beforeEach`, permitindo validar regras de negócio, consultas e efeitos persistidos sem depender do banco de produção. Quando um teste dessa camada falha, ele aponta para uma inconsistência na regra de negócio ou na interação direta entre Service, Repository e banco de teste.

- **Controller (Integração / Caixa-Preta):** A biblioteca Supertest dispara requisições HTTP reais contra uma instância Fastify conectada a um banco PostgreSQL de teste. O teste não conhece a implementação interna da rota, limitando-se a verificar o contrato observável: código de status HTTP, estrutura do corpo da resposta (body) e o efeito colateral persistido no banco de dados. Quando ocorre uma falha, indica-se que algum ponto no fluxo entre o controller e o banco de dados falhou, exigindo uma análise complementar para localizar a causa raiz.

- **Repository (Opcional):** Aplicado estritamente quando há queries SQL com lógica não trivial, como agregadores, JOINs compostos ou ordenações customizadas por enums, que demandem uma validação isolada e segura da camada de persistência.

&ensp; Um teste de integração de endpoint não substitui um teste de Service, e vice-versa. O teste de Service garante que a regra existe e funciona dentro da camada de negócio com apoio controlado da persistência; o teste de endpoint garante que essa mesma regra trafega e chega ao usuário corretamente através da API.

#### Priorização por Risco

&ensp; Os casos de teste não foram distribuídos uniformemente entre as funcionalidades do sistema. A suíte concentra uma cobertura mais densa nas regras de negócio de maior risco operacional para a BrPec, focando naquelas cuja violação causaria inconsistência irreversível nos dados do rebanho ou quebra de segregação entre os perfis cadastrados:

- **RN06 (registro de óbito sem evidência):** Um óbito aceito sem observação ou anexo elimina a rastreabilidade do evento no campo e inviabiliza qualquer auditoria posterior.

- **RN08 (transferência com retiros idênticos):** Geraria uma inconsistência silenciosa na contagem total de animais de cada retiro, sem apresentar nenhum erro explícito imediato para o usuário em tela.

- **RN14 e RN15 (quantidade zero ou negativa e data futura em registros zootécnicos):** Erros que comprometem diretamente a integridade do histórico consolidado, que serve de base para as decisões gerenciais e relatórios de exportações da fazenda.

- **RN02 e RN10 (segregação de perfis):** Abrange o controle para evitar o cadastro de capataz sem retiro vinculado ou ações do time de infraestrutura operando fora do seu escopo, impedindo violações de controle de acesso que afetam múltiplos módulos da aplicação.

&ensp; Essa priorização é refletida de forma transparente nos casos de teste detalhados na seção 5.1.2, onde os cinco cenários de maior criticidade recebem uma análise completa sob as diretrizes do padrão AAA e do mapeamento do caminho de falha.

#### Padrão AAA

&ensp; Todo caso de teste desenvolvido segue rigorosamente as três etapas abaixo, independentemente da camada na qual está inserido:

- **Arrange (Preparação):** Momento de instanciação das classes, definição dos payloads de entrada e preparação do estado mínimo necessário para o cenário, seja por configuração de dados no banco de teste, seja por mocks apenas quando alguma dependência externa exigir isolamento específico.

- **Act (Ação):** Execução direta do método de negócio ou disparo da requisição HTTP que está sob teste.

- **Assert (Verificação):** Validação final do resultado obtido, checando propriedades retornadas, exceções lançadas ou a correspondência dos códigos de status HTTP esperados.

#### Determinismo

&ensp; A suíte foi inteiramente projetada para produzir exatamente o mesmo resultado em qualquer ambiente de execução. Isso é garantido por quatro práticas técnicas:

- **Sem dependência de ordem:** Cada caso de teste é completamente autossuficiente e não depende de estados ou registros produzidos por um teste executado previamente.

- **Sem dependência do relógio:** As regras temporais utilizam datas de teste fixas e controladas, tornando os casos de teste invariantes ao longo do tempo.

- **Sem dependência de serviços externos:** A suíte não depende de APIs externas para validar os fluxos automatizados. Nos testes de Service, a dependência relevante é o PostgreSQL de teste configurado via `DATABASE_URL_TEST`, com estado controlado por limpeza e repopulação antes de cada cenário.

- **Sem dados residuais:** Nos testes de Service e nos testes de integração, o gancho `beforeEach` executa comandos de limpeza `TRUNCATE ... CASCADE` e recria apenas a massa mínima de dados de suporte necessária para satisfazer as restrições de chaves estrangeiras, evitando falhas por poluição ou sobra de dados no banco.

### 5.1.2. Testes de Service com banco de teste (white-box)

&ensp; Os testes desta seção cobrem a camada Service, verificando se cada Regra de Negócio (RN) é aplicada corretamente em caixa-branca. Diferentemente de uma abordagem unitária pura baseada em *mocks* de persistência, os testes adotados neste projeto instanciam os repositórios reais e acessam um banco PostgreSQL de teste. Cada suíte executa um ciclo controlado de limpeza e inicialização (`TRUNCATE` $\rightarrow$ `INSERT` de estado mínimo) no gancho `beforeEach`, garantindo isolamento total, previsibilidade e ausência de efeitos colaterais entre os casos de teste.

&ensp; A cobertura mínima exigida é de 80% na camada Service, medida e validada de forma objetiva através do relatório consolidado gerado pelo comando operacional: `npm test -- --coverage`, cujo resultado completo por camada é apresentado na seção 5.1.5.2.

&ensp; Os identificadores dos casos de teste seguem estritamente o padrão de rastreabilidade `CT[NÚMERO]`, vinculando-se explicitamente às regras de negócio correspondentes. A ordenação adotada reflete diretamente a prioridade das RN definida no Artefato 3, garantindo que os cenários de maior criticidade operacional sejam apresentados primeiro, com RN01 e RN02 no topo, por governarem o controle de acesso e a segregação de perfis, e RN14/RN15 na base, por cobrirem validações matemáticas e temporais dos registros zootécnicos. Esse padrão unificado permite o mapeamento direto e bidirecional na matriz de rastreabilidade estruturada nas seções subsequentes do projeto.

#### Casos de Teste por Service

**Estratégia de Isolamento e Determinismo Geral**

&ensp; Cada arquivo de teste instancia os repositórios reais e os serviços correspondentes, conectando-se diretamente ao banco de dados de teste configurado em `DATABASE_URL_TEST`. O determinismo e a estabilidade da execução assíncrona são garantidos por três mecanismos arquiteturais:

- **`limparEPopularBanco()` no `beforeEach`:** Executa um comando `TRUNCATE TABLE ... RESTART IDENTITY CASCADE` nas tabelas pertinentes da suíte, seguido de um `INSERT` estrito apenas com os dados base necessários (como os níveis de utilizador, registros de referência e retiros).
- **`jest.setTimeout(30000)`:** Configura o limite de tempo de execução para 30 segundos, prevenindo falhas espúrias decorrentes de flutuações de latência de rede ou contenção temporária no pool do banco de dados.
- **`afterAll` com `pool.end()`:** Garante o encerramento definitivo do pool de conexões do driver `pg` após o término da execução de todos os blocos, evitando handles abertos que gerariam travamentos ou *timeouts* no Jest.

**1. AutenticacaoService**

&ensp; Os testes deste serviço validam as regras de integridade do cadastro de identidades e os fluxos criptográficos de verificação de acesso.

| Caso de Teste | Método | Descrição | RN Vinculada | Resultado Esperado |
| :--- | :--- | :--- | :---: | :--- |
| **CT-UNI01** | `cadastrarUsuario` | Cadastra um supervisor válido com sucesso no sistema. | RN01 | Retorna o objeto do utilizador com `id` definido e o `nome` correspondente. |
| **CT-UNI02** | `cadastrarUsuario` | Rejeita a tentativa de cadastro quando o nome é fornecido vazio. | RN01 | Dispara exceção com a mensagem exata: `'Nome e obrigatorio'`. |
| **CT-UNI03** | `cadastrarUsuario` | Bloqueia o cadastro de perfil capataz que não possua um retiro associado. | RN02 | Dispara exceção com a mensagem exata: `'Capataz precisa estar vinculado a um retiro'`. |
| **CT-UNI04** | `autenticar` | Autentica um utilizador administrativo através de credenciais e senha válidas. | RN01 | Retorna as propriedades do utilizador com `credencial` correta e `ativo: true`. |
| **CT-UNI05** | `autenticar` | Bloqueia o acesso se um capataz tentar autenticar-se utilizando o fluxo de credenciais. | RN02 | Dispara exceção com a mensagem exata: `'Credencial ou senha incorretas'`. |

**2. TarefasService**

&ensp; Os testes deste serviço validam o ciclo de vida das ordens de serviço, prazos e distribuições de tarefas operacionais nos retiros.

| Caso de Teste | Método | Descrição | RN Vinculada | Resultado Esperado |
| :--- | :--- | :--- | :---: | :--- |
| **CT-UNI06** | `criarTarefa` | Cria e persiste uma tarefa válida aplicando os valores padrão da base de dados. | RN04 | Objeto persistido com `prioridade: 'media'`, `recorrencia: 'unica'` e `status_tarefa: 'pendente'`. |
| **CT-UNI07** | `criarTarefa` | Rejeita a criação se o título for composto apenas por espaços em branco. | RN04 | Dispara exceção contendo o fragmento de erro: `'vazio'`. |
| **CT-UNI08** | `criarTarefa` | Bloqueia a persistência se o formato textual da data for inválido. | RN04 | Dispara exceção contendo o fragmento de erro: `'data_tarefa'`. |
| **CT-UNI09** | `listarTarefas` | Retorna as tarefas cadastradas aplicando filtros cumulativos por retiro e data. | RN05 | Retorna um array contendo exclusivamente o registro correspondente aos filtros. |
| **CT-UNI10** | `atualizarTarefa` | Modifica os campos de título, prioridade e status de uma tarefa existente. | RN04 | Retorna o objeto contendo as novas propriedades atualizadas com sucesso. |
| **CT-UNI11** | `atualizarTarefa` | Impede a atualização caso o novo título submetido seja composto por espaços. | RN04 | Dispara exceção contendo o fragmento de erro: `'vazio'`. |
| **CT-UNI12** | `atualizarTarefa` | Bloqueia a atualização se uma string de data inválida for enviada no payload. | RN04 | Dispara exceção contendo o fragmento de erro: `'data_tarefa'`. |
| **CT-UNI13** | `deletarTarefa` | Remove de forma definitiva uma tarefa previamente guardada no banco de dados. | RN04 | Executa a remoção e uma consulta direta posterior (`SELECT`) retorna 0 linhas. |

**3. ChamadosService**

&ensp; Os testes deste serviço validam as regras de abertura e permissões de visualização das solicitações de manutenção corretiva da infraestrutura.

| Caso de Teste | Método | Descrição | RN Vinculada | Resultado Esperado |
| :--- | :--- | :--- | :---: | :--- |
| **CT-UNI14** | `criarChamado` | Bloqueia a criação de um chamado se o identificador do solicitante for omisso. | RN09 | Dispara exceção com a mensagem exata: `'aberto_por_id e obrigatorio'`. |
| **CT-UNI15** | `criarChamado` | Cria e persiste um chamado técnico com sucesso quando os dados são válidos. | RN09 | Retorna o objeto do chamado contendo um `id` gerado e o `titulo` correto. |
| **CT-UNI16** | `listarChamados` | Impede o acesso à listagem se o utilizador solicitante não for da infraestrutura. | RN10 | Dispara exceção com a mensagem exata: `'Somente membros do Time de Infraestrutura'`. |
| **CT-UNI17** | `listarChamados` | Permite a recuperação completa dos chamados para utilizadores da infraestrutura. | RN10 | Retorna um array estruturado contendo a listagem de chamados do sistema. |

**4. RegistrosService**

&ensp; Os testes deste serviço garantem a consistência matemática e temporal dos eventos zootécnicos e as regras de segurança na exportação de dados.

| Caso de Teste | Método | Descrição | RN Vinculada | Resultado Esperado |
| :--- | :--- | :--- | :---: | :--- |
| **CT-UNI18** | `listarRegistrosZootecnicos` | Recupera os registros zootécnicos filtrando os resultados por um período de datas. | RN07 | Retorna um array contendo os registros cujas datas estejam dentro do intervalo. |
| **CT-UNI19** | `buscarRegistroZootecnicoPorId` | Localiza e retorna as propriedades completas de um registro através do seu ID. | RN07 | Retorna o objeto detalhado correspondente ao identificador fornecido. |
| **CT-UNI20** | `criarRegistroZootecnico` | Rejeita o registro se a quantidade de animais informada for igual a zero. | RN14 | Dispara exceção com a mensagem exata: `'A quantidade deve ser maior que zero.'`. |
| **CT-UNI21** | `criarRegistroZootecnico` | Permite a criação estável do registro caso a data de gravação seja omitida. | RN15 | Retorna o objeto contendo o `id` preenchido e as sub-tabelas populadas. |
| **CT-UNI22** | `criarRegistroZootecnico` | Salva com sucesso um registro de nascimento com os seus detalhes complementares. | RN13–15 | Retorna a estrutura com a confirmação da quantidade e a categoria do animal. |
| **CT-UNI23** | `atualizarRegistroZootecnico` | Atualiza com sucesso as propriedades quantitativas de um registro no banco. | RN14 | Retorna o documento modificado refletindo a nova quantidade informada. |
| **CT-UNI24** | `exportarRegistros` | Bloqueia a extração de relatórios caso o nível do utilizador não possua privilégios. | RN07 | Dispara exceção com a mensagem: `'Usuario nao possui permissao...'`. |
| **CT-UNI25** | `exportarRegistros` | Gera e extrai um relatório de movimentação no formato binário XLSX para gerentes. | RN07 | Retorna um objeto contendo o `conteudo` como `Buffer` e o tipo MIME do Excel. |

**Análise dos Cinco Casos Prioritários**

&ensp; Os cinco cenários a seguir foram selecionados e ordenados em estrita conformidade com a prioridade dos Requisitos Funcionais determinada na matriz de relevância do sistema (Artefato 3). Cada análise demonstra analiticamente as quatro vertentes exigidas pelo barema: vinculação à regra de negócio, isolamento determinístico, aplicação prática do padrão estrutural AAA (Arrange-Act-Assert) e o comportamento lógico frente ao caminho de falha.

**1. CT-UNI02 — Nome vazio bloqueia o cadastro de utilizador (RN01 / RF001)**

<div align="center">
  <sup>Figura 79 – CT-UNI02 executado na ferramenta Postman.</sup>
  <br>
  <img src="../assets/documentação/computação/secao_5.1/ct-uni02.png" >
  <br>
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

* **Prioridade e Vínculo com a RN:** O controle de acessos (RF001) localiza-se no nível máximo de criticidade do sistema, dado que as validações de identidade precedem qualquer operação em campo. A **RN01** dita a obrigatoriedade absoluta do preenchimento do nome civil do utilizador para fins de responsabilização legal e auditoria.
* **Demonstração do Padrão AAA:**
    * **Arrange (Preparação):** O ambiente limpa o banco de dados e inicializa o `AutenticacaoService`. Define-se um payload contendo os parâmetros de perfil (`'supervisor'`), credencial e uma string de texto explicitamente vazia (`''`) atribuída ao campo nominal.
    * **Act (Execução):** Invoca-se de forma assíncrona o método `service.cadastrarUsuario('', 'supervisor', 'user.vazio', 'senha123', null)`.
    * **Assert (Verificação):** O Jest intercepta a execução avaliando se a Promise foi rejeitada com o erro esperado através da asserção: `.rejects.toThrow('Nome e obrigatorio')`.
* **Determinismo do Caso:** Garantido pelo isolamento do ciclo de vida da base de dados. Como a tabela `usuarios` sofre um `TRUNCATE ... CASCADE` imediatamente antes deste teste, o sistema assegura que conflitos de credenciais duplicadas ou estados residuais de execuções anteriores não mascarem a validação isolada do campo vazio.
* **Caminho de Falha:** Se a camada Service omitir a validação e falhar ao interceptar preventivamente a string vazia, a requisição avançará e tentará persistir o registro nulo no banco. O teste falhará apontando uma violação de asserção do Jest, acusando que a Promise resolveu com sucesso um cadastro que deveria ter sido sumariamente bloqueado.

**2. 	CT-UNI04 — Autenticação realizada com credencial e senha corretas (RN01 / RF001)**

<div align="center">
  <sup>Figura 80 – CT-UNI04 executado na ferramenta Postman.</sup>
  <br>
  <img src="../assets/documentação/computação/secao_5.1/ct-uni04.png" >
  <br>
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

* **Prioridade e Vínculo com a RN:** Também inserido no escopo crítico do RF001, este cenário valida a rota principal de autenticação do ecossistema. A **RN01** exige que a validação de acesso confira rigorosamente a correspondência do identificador alfanumérico juntamente com o hash criptográfico gerado pelo algoritmo SHA-256 a partir da senha introduzida pelo utilizador.
* **Demonstração do Padrão AAA:**
    * **Arrange (Preparação):** O estado inicial limpa o banco, insere o nível de utilizador `'supervisor'` e gera manualmente um registro na tabela `usuarios` contendo a credencial `'user.ok'` e o hash SHA-256 legítimo da senha plana `'senha12345'`.
    * **Act (Execução):** Aciona-se a execução do método de negócio: `service.autenticar('user.ok', 'senha12345')`.
    * **Assert (Verificação):** Executam-se três asserções estruturais sobre o objeto retornado: garante-se que o retorno está definido (`toBeDefined()`), que o utilizador mapeado possui a credencial correta (`toBe('user.ok')`) e que o status de atividade está habilitado (`toBe(true)`).
* **Determinismo do Caso:** O determinismo reside na inserção direta da massa de dados controlada via consultas SQL brutas (`pool.query`) no bloco de preparação. Isto assegura que o teste utilize sempre um par de credencial/hash conhecido e imutável, blindando a suíte contra quaisquer falhas espúrias de comunicação ou indisponibilidade de APIs externas de criptografia.
* **Caminho de Falha:** Caso ocorra uma falha de mapeamento de tipos no Service ou se a consulta interna falhar ao descriptografar/comparar o hash, o método retornará um estado indefinido (`undefined`) ou lançará um erro incorreto. O teste quebrará imediatamente nas asserções estruturais, sinalizando a interrupção da porta de entrada lógica da API.

**3. CT-UNI03 — Cadastro de capataz sem retiro vinculado é rejeitado (RN02 / RF002)**

<div align="center">
  <sup>Figura 81 – CT-UNI03 executado na ferramenta Postman.</sup>
  <br>
  <img src="../assets/documentação/computação/secao_5.1/ct-uni03.png" >
  <br>
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

* **Prioridade e Vínculo com a RN:** O RF002 governa o acesso do perfil operacional de campo (capatazes), que lida diretamente com o manejo dos animais. A **RN02** impõe uma restrição de integridade referencial: por questões de segurança de dados e segregação de escopo, nenhum capataz pode existir sem estar explicitamente vinculado a uma unidade geográfica (retiro) da fazenda.
* **Demonstração do Padrão AAA:**
    * **Arrange (Preparação):** O banco de dados passa pela limpeza completa. Configura-se uma chamada de cadastro definindo o nome `'Capataz Solto'` e o nível de acesso como `'capataz'`, porém definindo o parâmetro final correspondente ao identificador do retiro como nulo (`null`).
    * **Act (Execução):** Dispara-se a rotina de persistência: `service.cadastrarUsuario('Capataz Solto', 'capataz', null, null, null)`.
    * **Assert (Verificação):** O Jest valida se a Promise interceptou o payload incompleto e disparou a exceção correta através da asserção: `.rejects.toThrow('Capataz precisa estar vinculado a um retiro')`.
* **Determinismo do Caso:** Assegurado pelo facto de que o banco de dados não possui qualquer retiro previamente registado devido ao comando `TRUNCATE` executado na inicialização da suíte. Isso impede que o Service tente recuperar de forma automatizada ou adivinhar algum ID de retiro residual, isolando estritamente o cenário de omissão de dados.
* **Caminho de Falha:** Se a lógica do Service for falha e não contiver uma cláusula condicional que verifique o nível de utilizador associado à presença do retiro, o payload avançará para o repositório. A query de inserção prosseguirá contendo o campo nulo, criando um utilizador sem escopo delimitado no aplicativo. O caso de teste acusará falha por constatar a resolução indevida da Promise.

**4. CT-UNI07 — Título vazio bloqueia a criação de nova tarefa (RN04 / RF004)**

<div align="center">
  <sup>Figura 82 – CT-UNI07 executado na ferramenta Postman.</sup>
  <br>
  <img src="../assets/documentação/computação/secao_5.1/ct-uni07.png" >
  <br>
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

* **Prioridade e Vínculo com a RN:** O RF004 dita as regras para o fluxo de delegação operacional de atividades agrícolas e de pecuária. A **RN04** estabelece que as tarefas devem possuir obrigatoriamente descrições e títulos textuais válidos. Um payload submetido com espaços em branco simula uma entrada semanticamente nula, exigindo que o Service aplique rotinas de higienização (`trim()`) para rejeitar o fluxo de forma precoce.
* **Demonstração do Padrão AAA:**
    * **Arrange (Preparação):** No `beforeEach`, os identificadores de referência (`supervisorId` e `retiroId`) são gerados no banco limpo. Cria-se um payload de tarefa preenchendo todos os dados obrigatórios de forma correta, exceto o campo `titulo`, que é preenchido com espaços vazios (`'    '`).
    * **Act (Execução):** Submete-se o objeto de dados inválido ao método de criação: `service.criarTarefa({ criado_por: supervisorId, retiro_id: retiroId, titulo: '    ', data_tarefa: '2026-06-15' })`.
    * **Assert (Verificação):** O interpretador de testes Jest avalia se o erro interno foi lançado corretamente verificando se a Promise rejeitou com a mensagem esperada: `.rejects.toThrow('vazio')`.
* **Determinismo do Caso:** O determinismo é garantido porque os identificadores relacionais necessários (`supervisorId` e `retiroId`) são gerados de maneira controlada a cada ciclo de execução no gancho `beforeEach`. Isso afasta o risco de falhas por quebra de chaves estrangeiras (`FOREIGN KEY`), garantindo que o único motivo para a rejeição da Promise seja estritamente o título malformado.
* **Caminho de Falha:** Se o Service validar apenas se a propriedade do título está definida, ignorando a ocorrência de espaços em branco, a requisição prosseguirá e persistirá o registro no banco real. Isso causaria a inserção de tarefas invisíveis ou corrompidas no painel operacional dos colaboradores em campo. O teste acusará falha ao verificar que nenhuma exceção foi capturada.

**5. CT-UNI20 — Quantidade menor ou igual a zero em registro zootécnico é rejeitada (RN14 / RF010)**

<div align="center">
  <sup>Figura 83 – CT-UNI20 executado na ferramenta Postman.</sup>
  <br>
  <img src="../assets/documentação/computação/secao_5.1/ct-uni20.png" >
  <br>
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

* **Prioridade e Vínculo com a RN:** O RF010 gerencia o fluxo de alta volumetria e auditoria de eventos vitais do rebanho, como nascimentos, óbitos e transferências. A **RN14** determina que os campos de contagem quantitativa associados a estes eventos devem obrigatoriamente conter valores numéricos inteiros estritamente superiores a zero, impedindo distorções matemáticas nos relatórios gerenciais consolidados da fazenda.
* **Demonstração do Padrão AAA:**
    * **Arrange (Preparação):** O banco de dados limpa as tabelas zootécnicas e gera as chaves de utilizadores necessárias. Monta-se um payload de nascimento para a categoria `'bezerro'`, configurando deliberadamente o campo numérico `quantidade` com o valor limite inválido `0`.
    * **Act (Execução):** Invoca-se de forma assíncrona o método responsável pelo processamento do evento: `service.criarRegistroZootecnico(payload)`.
    * **Assert (Verificação):** O Jest monitoriza a Promise e assevera o lançamento da exceção matemática correta através da instrução de checagem exata: `.rejects.toThrow('A quantidade deve ser maior que zero.')`.
* **Determinismo do Caso:** O cenário mantém-se 100% determinístico através do isolamento total providenciado pelo descarte em cascata de dados das tabelas relacionais (`transferencias`, `obitos`, `nascimentos`, `registros_zootecnicos`) executado no `beforeEach`. Isto impede qualquer interferência de somatórios ou duplicidades de registros anteriores, focando estritamente na validação matemática da entrada atual.
* **Caminho de Falha:** Se a camada Service falhar ao aplicar a validação matemática explícita sobre a propriedade numérica, a transação avançará para a base de dados. O evento seria gravado com quantidade zero, gerando inconsistências severas e silenciosas nos relatórios estatísticos consumidos pela gerência. O teste capturará esse comportamento anómalo e reportará uma falha de asserção por ausência de erro.

### 5.1.3. Testes de Integração de Endpoints (black-box)

&ensp; Os testes de integração são executados sob uma perspetiva de caixa-preta (*black-box*), simulando requisições HTTP reais contra o servidor Fastify utilizando a biblioteca `supertest`. O objetivo principal é garantir que a orquestração entre rotas, controladores, middlewares de validação sintática e o banco de dados, tendo um PostgreSQL real que funcione de ponta a ponta sem falhas ou efeitos colaterais.

&ensp; A suite abrange um ecossistema completo de **66 cenários de testes automatizados**, onde cada endpoint e sub-rota principal foi mapeado sob os quatro cenários-chave:

* **Sucesso (200, 201 ou 204):** Processamento do fluxo feliz com persistência íntegra de dados no banco.

* **Falha de Validação (400 / 422 Equivalente):** Bloqueio precoce de payloads inválidos, tipos corrompidos ou chaves ausentes pelo validador de esquemas.

* **Regra de Negócio Violada (400 / 403 / 409 Equivalente):** Contenção lógica baseada nas regras de domínio pecuário e restrições hierárquicas de acesso por nível de usuário.

* **Recurso Não Encontrado (400 com mensagem controlada / 404 Equivalente):** Tratamento de IDs inexistentes em rotas que recebem `:id`, reformatando erros de chave física do PostgreSQL em JSON sanitizado.

#### Matriz de Cobertura de Endpoints e Cenários-Chave

**1. Módulo de Autenticação e Gestão de Usuários (`/api/cadastro` e `/api/login`)**

&ensp; Cobre as rotas de controle de identidade, validação de permissões hierárquicas e restrições sintáticas de payloads de cadastro.

| Código | Cenário-Chave | Rota / Método | Objetivo do Teste no Código (.spec.ts) | Resposta |
| :--- | :--- | :--- | :--- | :---: |
| **CT-INT01** | **Sucesso** | `POST /api/login` | RF001/RF003 - autentica gerente com credencial válida e retorna nível/permissões | **200** |
| **CT-INT02** | **Sucesso** | `POST /api/login` | RF002/RF003/RN02 - autentica capataz por nome e retorna retiro/permissões | **200** |
| **CT-INT02b** | **Regra Negócio** | `POST /api/login` | RN17 - rejeita login de usuário inativo (`ativo = false`) | **401** |
| **CT-INT03** | **Falha Validação** | `POST /api/cadastro` | RN02 - rejeita criação de capataz quando não associado a um retiro | **400** |
| **CT-INT04** | **Regra Negócio** | `POST /api/cadastro` | RN03 - impede atribuição de credencial/senha para nível capataz | **400** |
| **CT-INT04b** | **Regra Negócio** | `POST /api/cadastro` | RN01 - rejeita cadastro com credencial duplicada | **400** |
| **CT-INT05** | **Falha Validação** | `POST /api/cadastro` | RN03 - rejeita cadastro com nível operacional inexistente | **400** |

> **Nota:** este módulo não possui rotas com parâmetro `:id`, portanto não há cenário de "Recurso Não Encontrado" aplicável, substituído, na prática, pela validação de unicidade de credencial (CT-INT04b) e pelo bloqueio de usuário inativo (CT-INT02b).

**2. Módulo de Ordens de Serviço e Distribuição de Tarefas (`/api/tarefas`)**

&ensp; Cobre a criação de atividades base, testes de restrição de enums de recorrência, listagens gerais e remoções lógicas com barramento de IDs órfãos.

| Código | Cenário-Chave | Rota / Método | Objetivo do Teste no Código (.spec.ts) | Resposta |
| :--- | :--- | :--- | :--- | :---: |
| **CT-INT06** | **Sucesso** | `POST /api/tarefas` | RF004 - cria tarefa com campos obrigatórios e retorna dados persistidos | **201** |
| **CT-INT07** | **Falha Validação** | `POST /api/tarefas` | RF004 - rejeita criação de tarefa se o valor de recorrência for inválido | **400** |
| **CT-INT08** | **Sucesso** | `POST /api/tarefas` | RF004 - valida criação de tarefa enviando recorrência opcional válida | **201** |
| **CT-INT09** | **Recurso Inexistente** | `PUT /api/tarefas/:id` | Retorna erro controlado (`'Tarefa não encontrada.'`) ao atualizar tarefa com ID inválido | **400** |
| **CT-INT09b** | **Recurso Inexistente** | `DELETE /api/tarefas/:id` | Retorna erro controlado (`'Tarefa não encontrada.'`) ao remover tarefa com ID inválido | **400** |
| **CT-INT10** | **Sucesso** | `GET /api/tarefas` | Garante integridade verificando que uma tarefa deletada sai da listagem | **200** |

**3. Módulo de Chamados de Manutenção Corretiva (`/api/chamados`)**

&ensp; Cobre a abertura de ocorrências estruturadas por capatazes, supervisores e gerentes, vinculação de anexos, listagens parametrizadas por status e atualizações de ciclo de vida, com restrições de acesso para o time de infraestrutura.

| Código | Cenário-Chave | Rota / Método | Objetivo do Teste no Código (.spec.ts) | Resposta |
| :--- | :--- | :--- | :--- | :---: |
| **CT-INT11** | **Sucesso** | `POST /api/chamados` | RF015 - abre chamado de manutenção (capataz, supervisor ou gerente) e persiste dados iniciais | **201** |
| **CT-INT11b** | **Regra Negócio** | `POST /api/chamados` | RF015 - rejeita abertura de chamado por usuário de infraestrutura | **400** |
| **CT-INT12** | **Sucesso** | `POST /api/chamados/anexos` | RF016 - vincula com sucesso arquivo de anexo técnico ao chamado gerado | **201** |
| **CT-INT12b** | **Recurso Inexistente** | `POST /api/chamados/anexos` | RF016 - rejeita vínculo de anexo a `chamado_id` inexistente | **400** |
| **CT-INT13** | **Sucesso** | `GET /api/chamados` | RF017/RF023 - lista chamados técnicos filtrando por status e ordenando por prioridade | **200** |
| **CT-INT13b** | **Regra Negócio** | `GET /api/chamados` | RN10 - rejeita listagem para usuário fora do Time de Infraestrutura | **400** |
| **CT-INT13c** | **Recurso Inexistente** | `GET /api/chamados/:id` | RF018 - retorna erro (`'Chamado nao encontrado.'`) ao consultar ID inexistente | **400** |
| **CT-INT14** | **Sucesso** | `PATCH /api/chamados/:id/status` | RF019 - atualiza status do chamado para fechado com sucesso | **200** |
| **CT-INT15** | **Sucesso** | `PATCH /api/chamados/:id/prioridade` | RF022 - altera o nível de prioridade do chamado ativo para alta | **200** |


**4. Módulo de Registros Zootécnicos e Manejo do Rebanho (`/api/registros`)**

&ensp; Cobre os eventos bio-operacionais do rebanho, restrições impeditivas de óbito sem comprovação, transferências entre retiros e exportação controlada de relatórios.

| Código | Cenário-Chave | Rota / Método | Objetivo do Teste no Código (.spec.ts) | Resposta |
| :--- | :--- | :--- | :--- | :---: |
| **CT-INT16** | **Sucesso** | `POST /api/registros` | RF010 - cria registro de nascimento e valida payload de retorno persistido | **201** |
| **CT-INT17** | **Sucesso** | `POST /api/registros` | RF010 - cria registro de óbito com observação válida e metadados de anexo | **201** |
| **CT-INT18** | **Regra Negócio** | `POST /api/registros` | RN06 - barra criação de óbito caso falte o anexo obrigatório | **400** |
| **CT-INT18b** | **Regra Negócio** | `POST /api/registros` | RN06 - barra óbito com campo observação em branco (apenas espaços) | **400** |
| **CT-INT19** | **Sucesso** | `POST /api/registros` | RF010 - cria transferência de bovinos entre dois retiros válidos e distintos | **201** |
| **CT-INT19b** | **Regra Negócio** | `POST /api/registros` | RN08 - rejeita transferência quando retiro de origem e destino são iguais | **400** |
| **CT-INT19c** | **Falha Validação** | `POST /api/registros` | RN14/RN15 - rejeita quantidade ≤ 0 e data de registro futura ou em formato inválido | **400** |
| **CT-INT19d** | **Recurso Inexistente** | `PUT /api/registros/:id` / `DELETE /api/registros/:id` | Retorna erro controlado ao atualizar/deletar registro com ID inexistente | **400** |
| **CT-INT20** | **Sucesso** | `GET /api/registros/exportacao` | RF008 - exporta registros em CSV e em planilha Excel (XLSX) compactada para gerente | **200** |
| **CT-INT20b** | **Regra Negócio** | `GET /api/registros/exportacao` | RN11 - rejeita exportação solicitada por capataz sem permissão | **403** |
| **CT-INT20c** | **Falha Validação** | `GET /api/registros/exportacao` | RN12 - rejeita exportação quando `data_inicio` é posterior a `data_fim` | **400** |

*(Nota: Os casos adicionais que totalizam os 66 cenários da suíte correspondem a baterias parametrizadas e variações de schema, listagem e busca por ID, que validam exaustivamente os middlewares sintáticos do pipeline da API.)*

#### Análise Analítica de Evidência de Cobertura

&ensp; A distribuição real da suíte de testes de integração reflete uma cobertura direta dos requisitos funcionais (RF) e regras de negócio (RN) monitoradas pelo barema avaliativo:

1. **Sucesso (200 / 201 / 204):** Testado amplamente nos fluxos felizes do ecossistema, incluindo autenticação de perfis, agendamento de ordens de serviço, abertura de chamados técnicos por capataz/supervisor/gerente, criação de eventos zootécnicos (nascimento, óbito, transferência) e geração de arquivos de exportação em CSV e Excel (onde o teste abre o arquivo zipado e valida os marcadores nativos `PK`, `xl/workbook.xml` e strings como `bezerro`).

2. **Falha de Validação (400 / 422 Equivalente):** Evidenciada pelo teste que submete payloads fora do padrão sintático de esquemas esperados, como no envio de uma string de recorrência inválida (`'anual'`) em tarefas, ou de uma `quantidade` zero/negativa e datas em formato inválido em registros zootécnicos, provando a rejeição antecipada na camada de validação antes de atingir o banco de dados.

3. **Regra de Negócio Violada (400 / 403 / 409 Equivalente):** Cobertura comprovada através de restrições críticas do domínio agropecuário atuando como barreiras de integridade lógica: impedir que um capataz seja cadastrado sem um retiro associado; bloquear login de usuários inativos; impedir credenciais para nível capataz; bloquear abertura de chamados por membros da infraestrutura e restringir a listagem de chamados apenas a esse mesmo time; bloquear registro de óbito sem anexo ou observação; impedir transferências com retiro de origem igual ao de destino; e negar relatórios gerenciais de exportação a perfis operacionais com código HTTP **403**.

4. **Recurso Não Encontrado (400 com mensagem controlada / 404 Equivalente):** Demonstrada de forma consistente nos módulos de Tarefas, Chamados e Registros, que manipulam identificadores órfãos (como `'00000000-0000-0000-0000-000000000000'`) em rotas `PUT`, `DELETE`, `GET /:id` e `POST .../anexos`, atestando que a API intercepta com segurança os erros de chave física do PostgreSQL e os reformata num JSON sanitizado contendo a propriedade `erro` (ex.: `'Tarefa não encontrada.'`, `'Chamado nao encontrado.'`). Esta abordagem cumpre o papel de um erro 404 ao evitar o vazamento de dados internos de infraestrutura e garantir tratamento previsível para rotas inexistentes em todos os módulos centrais.

### 5.1.4. Testes de Integração do Mecanismo de Sincronização (PWA Offline-First)

&ensp; Uma das características críticas da aplicação é a sua capacidade de operar em modo *offline-first* no dispositivo móvel do capataz, permitindo o registro contínuo do manejo mesmo em zonas de sombra de conectividade celular. Para garantir a resiliência desta camada, foi desenvolvida uma suíte de testes de integração específica para o endpoint `/api/sync/deltas` (centralizada no arquivo `sync.spec.ts`). Esses testes simulam a descarga em lote de dados acumulados temporariamente no IndexedDB do PWA assim que a ligação à internet é restabelecida.

&ensp; A estratégia de testes simula requisições reais injetando payloads complexos e avalia a robustez do sistema sob quatro frentes cruciais: persistência atômica em lote, integridade relacional estrita, rejeição sintática precoce no middleware de validação e blindagem contra duplicidade via identificadores universais gerados na origem (`client_uuid`).

#### Matriz de Cobertura Completa do Endpoint de Sincronização

**Módulo de Sincronização de Dados e Resolução de Conflitos (`/api/sync`)**

&ensp; Cobre a ingestão, decodificação e distribuição de múltiplos eventos concorrentes (nascimentos, óbitos e transferências), assegurando que o servidor orquestre corretamente a criação dos registros e seus relacionamentos derivados.

| Código | Cenário-Chave | Rota / Método | Objetivo do Teste no Código (`sync.spec.ts`) | Resposta |
| :--- | :--- | :--- | :--- | :---: |
| **CT-SYNC01** | **Sucesso (Lote)** | `POST /api/sync/deltas` | RF010 - Processa e persiste com sucesso um lote contendo eventos híbridos de nascimento e transferência. | **200** |
| **CT-SYNC02** | **Regra Negócio** | `POST /api/sync/deltas` | **Idempotência (Conflitos):** Ignora deltas duplicados que possuam o mesmo `client_uuid`, evitando redundância de registros. | **200** |
| **CT-SYNC03** | **Falha Validação** | `POST /api/sync/deltas` | Rejeita o lote completo se um evento de nascimento omitir a propriedade obrigatória `categoria`. | **400** |
| **CT-SYNC04** | **Falha Validação** | `POST /api/sync/deltas` | Barra a sincronização de eventos de óbito caso a propriedade obrigatória `causa` não seja informada. | **400** |
| **CT-SYNC05** | **Falha Validação** | `POST /api/sync/deltas` | Bloqueia a inserção de registros de transferência se os retiros de origem e destino forem omitidos. | **400** |
| **CT-SYNC06** | **Falha Validação** | `POST /api/sync/deltas` | Intercepta erros estruturais barando lotes em que o campo identificador `client_uuid` esteja ausente. | **400** |
| **CT-SYNC07** | **Falha Validação** | `POST /api/sync/deltas` | Rejeita deltas zootécnicos cuja propriedade `quantidade` seja igual a zero ou apresente valores negativos. | **400** |
| **CT-SYNC08** | **Falha Validação** | `POST /api/sync/deltas` | Impede a ingestão de payloads corrompidos contendo tipos de eventos não homologados (ex: *tipo_inexistente*). | **400** |
| **CT-SYNC09** | **Recurso Inexistente**| `POST /api/sync/deltas` | **Erro de Chave Estrangeira:** Controla falhas relacionais ao tentar sincronizar um evento com `retiro_id` inexistente. | **400** |
| **CT-SYNC10** | **Sucesso (Banco)** | `POST /api/sync/deltas` | **Evidência de Estado:** Garante que o registro zootécnico foi fisicamente gravado e indexado no PostgreSQL após o retorno positivo do lote. | **200** |

#### Detalhamento Técnico e Estratégia de Resolução de Conflitos

&ensp; Os dez testes automatizados comprovam que a arquitetura distribuída foi blindada contra as falhas mais comuns de concorrência e integridade em aplicações desconectadas:

1. **Idempotência via Chave de Origem (`client_uuid`):** Quando o PWA opera offline, gera um UUID v4 no dispositivo do capataz para cada manejo. O cenário de conflito injeta intencionalmente o mesmo delta por duas vezes. A API intercepta o identificador duplicado e impede a inserção de registros fantasmas, assegurando a consistência física dos dados biológicos do rebanho.

2. **Atomicidade e Validação em Camadas:** O validador de esquemas atua na fronteira da rota. Se um lote com dezenas de movimentações conter um único evento corrompido ou com formato inválido (como testado nos cenários de quantidades negativas ou falta de campos específicos de categorias), a transação é revertida imediatamente com erro 400. Isto evita o estado de "banco parcialmente atualizado".

3. **Mapeamento Polimórfico de Estado:** O teste de persistência física (cenário 10) confirma o sucesso da orquestração de banco de dados. O servidor Fastify lê a fila de deltas, identifica a natureza de cada operação e distribui as informações de forma dinâmica entre a tabela base (`registros_zootecnicos`) e suas respectivas ramificações relacionais no PostgreSQL, devolvendo ao PWA a confirmação exata para limpeza segura do cache do IndexedDB local.

### 5.1.5. Evidências de Execução

&ensp; Esta seção mostra os resultados das três suítes de testes automatizados que cobrem o backend da aplicação: testes unitários de Service (white-box), testes de integração de endpoints (black-box) e testes de integração do mecanismo de sincronização offline (PWA). Os dados abaixo confirmam que as rotas estão estáveis, que regressões lógicas estão bloqueadas e que os testes cobrem as regras de negócio e requisitos funcionais definidos nas matrizes do projeto.

#### 5.1.5.1. Output de Execução do Jest (npm test)

&ensp; A validação prática de todo o sistema de testes ocorre quando rodamos as suítes usando o framework Jest. Esse processo junta os testes unitários das regras de negócio (*.service.test.ts*), os testes de integração das rotas (*.spec.ts*) e os testes do sistema de sincronização offline (*sync.spec.ts*). Ao todo, são executados 101 cenários de teste independentes que garantem que o sistema funciona corretamente e não apresenta falhas.

<div align="center">
  <sup>Figura 84 – Print do Output de Execução do JEST no terminal.</sup>
  <br>
  <img src="../assets/documentação/computação/suiteTestes.png">
  <br>
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

&ensp; A distribuição desses testes foi feita de forma estratégica para proteger as partes mais importantes do software. A suíte completa é dividida em 25 testes unitários focados nas regras da camada Service (mapeados de UT-UNI01 a UT-UNI25), 66 testes de integração para testar o comportamento das rotas da API (onde mostramos os 20 principais na seção 5.1.3) e 10 testes específicos para o envio de dados offline (mapeados de UT-SYNC01 a UT-SYNC10), garantindo que as informações vindas do campo sejam salvas sem erros.

#### 5.1.5.2. Relatório de Cobertura (npm test -- --coverage)
 
&ensp; Para além da validação lógica dos cenários individuais e integrados, a eficácia do ecossistema de testes do sistema é avaliada quantitativamente através de métricas de cobertura de código (code coverage). Esta análise garante que as ramificações e estruturas de controle implementadas foram efetivamente percorridas e validadas pelas suítes de teste executadas.

&ensp; A medição foi realizada de forma integrada por meio do motor de execução do Jest, utilizando a ferramenta nativa baseada no Istanbul. Ao disparar o comando `npm test -- --coverage`, o sistema analisa dinamicamente quatro métricas fundamentais: a cobertura de instruções (Statements), ramificações condicionais (Branches), sub-rotinas (Functions) e linhas de código (Lines). O resultado consolidado da execução e o resumo por camada de software podem ser observados na figura e na tabela a seguir.

<div align="center">
  <sup>Figura 85 – Print do Relatório de Cobertura no terminal.</sup>
  <br>
  <img src="../assets/documentação/computação/secao_5.1/coverage.png">
  <br>
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

&ensp; Os resultados mostram que os testes funcionaram bem e que o sistema está seguro. A camada com as regras do negócio passou da meta exigida, com destaque para as partes de tarefas e de sincronização offline, que foram totalmente testadas. Isso ajuda a garantir o bom funcionamento da aplicação e a evitar que novos erros apareçam no futuro, confirmando que a lógica principal do aplicativo está protegida.

#### 5.1.5.3. Mapeamento CT → RN → RF
 
&ensp; A tabela abaixo conecta todos os casos de teste implementados, unitários (`CT-UNI`), de integração de endpoints (`CT-INT`) e de sincronização (`CT-SYNC`), às regras de negócio e requisitos funcionais que cada um cobre. O mapeamento é consistente com a Matriz RF → RN → Endpoint (seção 3.1.4) e com a RTM (seção 3.9).

**Testes Unitários de Service**
 
| Código CT | Método / Service | Descrição | RN | RF |
| :--- | :--- | :--- | :---: | :---: |
| **CT-UNI01** | `cadastrarUsuario` — AutenticacaoService | Cadastra supervisor válido com sucesso | RN01 | RF001 |
| **CT-UNI02** | `cadastrarUsuario` — AutenticacaoService | Rejeita cadastro com nome vazio | RN01 | RF001 |
| **CT-UNI03** | `cadastrarUsuario` — AutenticacaoService | Bloqueia capataz sem retiro vinculado | RN02 | RF002 |
| **CT-UNI04** | `autenticar` — AutenticacaoService | Autentica usuário com credencial e senha corretas | RN01 | RF001 |
| **CT-UNI05** | `autenticar` — AutenticacaoService | Bloqueia capataz tentando logar por credencial | RN02 | RF002 |
| **CT-UNI06** | `criarTarefa` — TarefasService | Cria tarefa válida com valores padrão do banco | RN04 | RF004 |
| **CT-UNI07** | `criarTarefa` — TarefasService | Rejeita criação com título vazio ou só espaços | RN04 | RF004 |
| **CT-UNI08** | `criarTarefa` — TarefasService | Bloqueia criação com formato de data inválido | RN04 | RF004 |
| **CT-UNI09** | `listarTarefas` — TarefasService | Lista tarefas aplicando filtros por retiro e data | RN05 | RF005 |
| **CT-UNI10** | `atualizarTarefa` — TarefasService | Atualiza título, prioridade e status com sucesso | RN04 | RF004 |
| **CT-UNI11** | `atualizarTarefa` — TarefasService | Impede atualização com título vazio | RN04 | RF004 |
| **CT-UNI12** | `atualizarTarefa` — TarefasService | Bloqueia atualização com data inválida no payload | RN04 | RF004 |
| **CT-UNI13** | `deletarTarefa` — TarefasService | Remove tarefa do banco; `SELECT` posterior retorna 0 linhas | RN04 | RF004 |
| **CT-UNI14** | `criarChamado` — ChamadosService | Bloqueia criação de chamado sem `aberto_por_id` | RN09 | RF015 |
| **CT-UNI15** | `criarChamado` — ChamadosService | Cria chamado com sucesso quando os dados são válidos | RN09 | RF015 |
| **CT-UNI16** | `listarChamados` — ChamadosService | Impede acesso à listagem para usuário fora da infraestrutura | RN10 | RF017 |
| **CT-UNI17** | `listarChamados` — ChamadosService | Lista chamados com sucesso para usuário de infraestrutura | RN10 | RF017 |
| **CT-UNI18** | `listarRegistrosZootecnicos` — RegistrosService | Retorna registros filtrando por período de datas | RN07 | RF021 |
| **CT-UNI19** | `buscarRegistroZootecnicoPorId` — RegistrosService | Retorna registro completo pelo ID | RN07 | RF021 |
| **CT-UNI20** | `criarRegistroZootecnico` — RegistrosService | Rejeita registro com quantidade igual a zero | RN14 | RF010 |
| **CT-UNI21** | `criarRegistroZootecnico` — RegistrosService | Permite criação sem `data_registro` informada | RN15 | RF010 |
| **CT-UNI22** | `criarRegistroZootecnico` — RegistrosService | Salva registro de nascimento com detalhes complementares | RN13–15 | RF010 |
| **CT-UNI23** | `atualizarRegistroZootecnico` — RegistrosService | Atualiza quantidade do registro com sucesso | RN14 | RF006 |
| **CT-UNI24** | `exportarRegistros` — RegistrosService | Bloqueia exportação para usuário sem permissão | RN07 | RF008 |
| **CT-UNI25** | `exportarRegistros` — RegistrosService | Gera Buffer XLSX válido com dados reais para gerente | RN07 | RF008 |

**Testes de Integração de Endpoints**

| Código CT | Cenário | Descrição | RN | RF | Endpoint / Método |
| :--- | :--- | :--- | :---: | :---: | :--- |
| **CT-INT01** | Sucesso | Autentica gerente com credencial válida e retorna nível e permissões | RN01, RN02 | RF001, RF003 | `POST /api/login` |
| **CT-INT02** | Sucesso | Autentica capataz por nome e retorna retiro e permissões | RN01, RN02 | RF002, RF003 | `POST /api/login` |
| **CT-INT03** | Falha Validação | Rejeita cadastro de capataz sem retiro associado | RN01, RN02 | RF001 | `POST /api/cadastro` |
| **CT-INT04** | Regra Negócio | Impede atribuição de credencial e senha para nível capataz | RN02, RN03 | RF001 | `POST /api/cadastro` |
| **CT-INT05** | Recurso Inexistente | Rejeita cadastro com nível de acesso inexistente no sistema | RN03 | RF001 | `POST /api/cadastro` |
| **CT-INT06** | Sucesso | Cria tarefa com campos obrigatórios e retorna dados persistidos | RN04, RN05 | RF004 | `POST /api/tarefas` |
| **CT-INT07** | Falha Validação | Rejeita criação de tarefa com valor de recorrência inválido | RN04 | RF004 | `POST /api/tarefas` |
| **CT-INT08** | Sucesso | Cria tarefa com campo de recorrência opcional preenchido | RN05 | RF004 | `POST /api/tarefas` |
| **CT-INT09** | Recurso Inexistente | Retorna erro ao tentar remover tarefa com ID inexistente | RN05 | RF004 | `DELETE /api/tarefas/:id` |
| **CT-INT10** | Sucesso | Confirma que tarefa deletada não aparece na listagem | RN05 | RF005, RF009, RF011 | `GET /api/tarefas` |
| **CT-INT11** | Sucesso | Abre chamado de manutenção com sucesso e persiste dados iniciais | RN09 | RF015 | `POST /api/chamados` |
| **CT-INT12** | Sucesso | Vincula arquivo de anexo técnico ao chamado com sucesso | RN18 | RF016 | `POST /api/chamados/anexos` |
| **CT-INT13** | Sucesso | Lista chamados filtrando por status operacional | RN10 | RF017, RF018, RF023 | `GET /api/chamados` |
| **CT-INT14** | Sucesso | Atualiza status do chamado para fechado com sucesso | RN10 | RF019 | `PATCH /api/chamados/:id/status` |
| **CT-INT15** | Sucesso | Altera prioridade do chamado ativo para alta | RN10 | RF022 | `PATCH /api/chamados/:id/prioridade` |
| **CT-INT16** | Sucesso | Cria registro de nascimento e valida dados retornados | RN13, RN14, RN15 | RF010, RF014 | `POST /api/registros` |
| **CT-INT17** | Sucesso | Cria registro de óbito com observações válidas e anexo | RN06, RN13, RN14 | RF010, RF014 | `POST /api/registros` |
| **CT-INT18** | Regra Negócio | Barra criação de óbito sem o anexo comprobatório obrigatório | RN06 | RF010, RF014 | `POST /api/registros` |
| **CT-INT19** | Sucesso | Cria transferência de animais entre dois retiros distintos | RN08, RN13, RN15 | RF010, RF014 | `POST /api/registros` |
| **CT-INT20** | Sucesso | Exporta registros em planilha Excel (XLSX) | RN11, RN12 | RF008 | `GET /api/registros/exportacao` |

**Testes de Sincronização PWA Offline-First**

| Código CT | Cenário | Descrição | RN | RF | Endpoint / Método |
| :--- | :--- | :--- | :---: | :---: | :--- |
| **CT-SYNC01** | Sucesso | Processa e persiste lote com eventos de nascimento e transferência | RN16 | RF024 | `POST /api/sync/deltas` |
| **CT-SYNC02** | Regra Negócio | Ignora deltas duplicados com mesmo `client_uuid` | RN16 | RF024 | `POST /api/sync/deltas` |
| **CT-SYNC03** | Falha Validação | Rejeita lote se evento de nascimento omitir a propriedade `categoria` | RN13 | RF024 | `POST /api/sync/deltas` |
| **CT-SYNC04** | Falha Validação | Barra sincronização de óbito sem a propriedade `causa` | RN14 | RF024 | `POST /api/sync/deltas` |
| **CT-SYNC05** | Falha Validação | Bloqueia transferência com retiros de origem e destino omitidos | RN15 | RF024 | `POST /api/sync/deltas` |
| **CT-SYNC06** | Falha Validação | Rejeita lotes sem o campo identificador `client_uuid` | RN16 | RF024 | `POST /api/sync/deltas` |
| **CT-SYNC07** | Falha Validação | Rejeita deltas com `quantidade` zero ou negativa | RN13, RN14, RN15 | RF024 | `POST /api/sync/deltas` |
| **CT-SYNC08** | Falha Validação | Bloqueia payloads com tipos de eventos não reconhecidos | RN16 | RF024 | `POST /api/sync/deltas` |
| **CT-SYNC09** | Recurso Inexistente | Controla erro ao sincronizar evento com `retiro_id` inexistente | RN16 | RF024 | `POST /api/sync/deltas` |
| **CT-SYNC10** | Sucesso | Confirma que o registro foi gravado no banco após retorno positivo | RN16 | RF024, RF010, RF014 | `POST /api/sync/deltas` |

&ensp; Os casos de teste distribuídos entre as três suítes cobrem de forma rastreável as principais regras de negócio e requisitos funcionais do sistema. A cobertura média de **95,71%** na camada Service, combinada com a ausência de falhas no output do Jest, confirma que o backend está estável e que as regras críticas de autenticação, manejo de rebanho, gestão de tarefas, chamados de manutenção e sincronização offline estão devidamente protegidas contra regressões. O mapeamento CT → RN → RF apresentado garante rastreabilidade completa entre os testes implementados, regras de negócio e requisitos funcionais do sistema.

## 5.2. Testes de usabilidade (sprint 5)

&ensp; Os testes de usabilidade constituem uma etapa central no ciclo de validação de qualquer sistema interativo, pois permitem avaliar se a interface desenvolvida atende de forma efetiva às necessidades reais dos seus usuários. Enquanto os testes automatizados apresentados na seção anterior verificam a correção técnica do backend, os testes de usabilidade investigam a experiência de uso do sistema, identificando barreiras de compreensão, dificuldades de navegação e inconsistências entre o comportamento esperado pelo usuário e o comportamento real da aplicação.

&ensp; Para a condução dos testes de usabilidade da PecSync, foram envolvidos quatro perfis distintos de participantes, o que permite uma avaliação abrangente e representativa da aplicação:

- **Usuários com Conhecimento Contextual:** Alunos da turma de desenvolvimento que participaram do processo de construção do projeto. Esse perfil já possui familiaridade com os fluxos e as decisões de design da aplicação, o que permite identificar inconsistências em relação à especificação definida.

- **Usuário Especialista:** Professor com formação técnica em Graphic Design, além de conhecimento do contexto do projeto. Esse perfil conduz uma análise mais criteriosa, fundamentada em princípios de usabilidade como as heurísticas de Nielsen, sendo capaz de identificar problemas estruturais que podem passar despercebidos por avaliadores não especializados.

- **Usuários Sem Conhecimento Prévio:** Alunos da Inteli externos ao projeto, sem contato anterior com a PecSync. Por não carregarem os vieses de quem participou do desenvolvimento, esse perfil representa o olhar mais próximo do usuário real em um primeiro acesso à plataforma.

- **Usuários Finais do Domínio:** Representantes da BrPec Agropecuária S.A., sendo um Supervisor e um Gerente, que compõem o público-alvo legítimo da aplicação. Por dominarem o contexto operacional da pecuária e os fluxos de trabalho que a PecSync busca digitalizar, esse perfil é o mais relevante do ponto de vista de validação funcional e aderência à realidade do uso em campo.

&ensp; A diversidade de perfis foi intencional: cada grupo contribui com uma perspectiva diferente sobre a aplicação, possibilitando que os resultados abranjam tanto aspectos técnicos de design quanto a adequação da solução às necessidades práticas dos usuários reais. Os resultados dos testes estão organizados nas subseções a seguir, sendo a seção 5.2.1 dedicada ao relatório dos testes de guerrilha, conduzidos em sessões rápidas e informais com foco em identificar problemas críticos de usabilidade, e a seção 5.2.2 ao relatório dos testes SUS (System Usability Scale), que quantifica a percepção geral de usabilidade da plataforma por meio de uma escala padronizada internacionalmente. 

### 5.2.1. Relatório de testes de guerrilha

&ensp; Os testes de guerrilha foram conduzidos com 11 participantes pertencentes aos quatro perfis definidos para esta avaliação: 1 Usuário com Conhecimento Contextual (estudante da Inteli com conhecimento interno do projeto), 1 Usuário Especialista (professor de Design do Inteli), 7 Usuários Sem Conhecimento Prévio (estudantes do Inteli externos ao projeto) e 2 Usuários Finais do Domínio (Gerente e Supervisor da BrPec Agropecuária). Cada participante foi exposto a um conjunto de tarefas que cobrem os principais fluxos do sistema, simulando cenários reais de uso da PecSync. A seguir, cada tarefa é descrita com suas etapas, expectativas, ocorrências consolidadas e uma análise técnica dos resultados.

**Tarefa 1 — Acesso como Capataz e Visualização de Tarefas**
 
**Enunciado:** *Suponha que você é um capataz do Retiro Acurizal e acabou de começar o seu turno. Utilize o sistema para acessar sua interface e verificar quais tarefas estão atribuídas a você hoje.*
 
**Etapas, Expectativas e Ocorrências:**
 
| **Etapa** | **Descrição** | **Expectativa** | **Ocorrências Consolidadas** |
|---|---|---|---|
| 1 | Acessar a aplicação e selecionar a opção "Operação em campo" | Acessar a opção correta com facilidade | Todos os participantes acessaram a parte correta da plataforma sem dificuldade |
| 2 | Inserir o nome do usuário fornecido | Inserir o nome com facilidade | 4 de 11 participantes tiveram dificuldade devido à necessidade de acento no nome; os demais não encontraram problema, embora alguns tenham notado a exigência de acentuação |
| 3 | Visualizar o dashboard e as tarefas em aberto do dia | Visualizar as tarefas imediatamente após o login | A maioria visualizou corretamente; 3 participantes (Thiago, Cléber e Rogério) ficaram confusos com a navegação geral do dashboard |
| 4 | Clicar em uma tarefa para visualizar seus detalhes | Acessar os detalhes de forma intuitiva | 3 participantes (Thiago, Cléber e Rogério) confundiram a área de tarefas com os chamados de manutenção exibidos abaixo; Isabella identificou que o botão de "descer" para sair do modal de detalhes não estava funcionando |
 
**Resultados Gerais:**
 
| **Resultado** |**Quant. Usuários** | **%**|
|---|---|---|
| Conseguiu com sucesso | 7 | 63,6% |
| Conseguiu com dificuldade | 4 | 36,4% |
| Não conseguiu | 0 | 0% |
 
**Análise Técnica:**
 
&ensp; A Tarefa 1 revelou dois problemas distintos de usabilidade. O primeiro, recorrente em quatro participantes de perfis diferentes, diz respeito à exigência de acento no campo de nome do capataz durante o login. A solução adotada pela equipe foi padronizar os nomes de usuário em letras maiúsculas e sem acentuação, eliminando a ambiguidade de digitação e tornando o login mais resiliente para o perfil do capataz, que frequentemente opera em dispositivos móveis em condições de campo.
 
&ensp; O segundo problema está na arquitetura de informação da interface do capataz: a ausência de uma separação visual clara entre tarefas e chamados de manutenção gerou confusão para três participantes, incluindo o Gerente da BrPec. Esse dado é especialmente relevante porque Cléber e Rogério têm familiaridade com o contexto operacional da fazenda, o que indica que o problema não é de falta de conhecimento do domínio, mas de hierarquia visual insuficiente, por isso a solução adotada foi incluir a seção de chamados diretamente na aba de navegação, evitando que o usuário precise buscá-la dentro da tela de tarefas. Também foi identificado um bug pontual no modal de detalhes da tarefa: o botão de navegação "descer" para fechar o modal não estava funcional, forçando o uso exclusivo do botão de saída e reduzindo a fluidez da navegação, problema que foi corrigido pela equipe ao longo do sprint.
 
---
**Tarefa 2 — Registro de Nascimento de Animais**
 
**Enunciado:** *Suponha que você é um capataz em campo e observou o nascimento de 5 bezerros no retiro. Utilize o sistema para registrar esse evento zootécnico no modo online.*
 
**Etapas, Expectativas e Ocorrências:**
 
| **Etapa** | **Descrição** | **Expectativa** | **Ocorrências Consolidadas** |
|---|---|---|---|
| 1 | Navegar até a seção de Manejo | Navegar sem dificuldade | Todos os participantes navegaram sem dificuldade |
| 2 | Selecionar a opção de criar registro de Nascimento | Localizar o formulário sem dificuldade | 2 participantes tiveram dificuldade para encontrar a opção de registro; os demais não apresentaram problemas |
| 3 | Preencher os campos obrigatórios: retiro, categoria e quantidade | Identificar campos obrigatórios e preencher corretamente | 2 participantes sinalizaram ausência de indicação visual de obrigatoriedade dos campos; 1 participante teve dúvida sobre categorias por falta de conhecimento do domínio pecuário |
| 4 | Utilizar o recurso de transcrição de voz e submeter o registro | Utilizar o recurso de voz sem dificuldade | 4 participantes não conseguiram usar a transcrição de voz em dispositivos iOS |
 
**Resultados Gerais:**
 
| **Resultado** | **Quant. Usuários** | **%** |
|---|---|---|
| Conseguiu com sucesso | 7 | 63,6% |
| Conseguiu com dificuldade | 3 | 27,3% |
| Não conseguiu | 0 | 0% |
| Não Testou | 1 | 9,1% |
 
**Análise Técnica:**
 
&ensp; A dificuldade com o recurso de transcrição de voz, registrada por 4 participantes, ocorreu em dispositivos iOS utilizados durante os testes. Vale destacar, entretanto, que o perfil real do capataz operará com dispositivos Android, sistema para o qual a funcionalidade foi desenvolvida e validada. A ocorrência nos testes, portanto, reflete uma limitação do ambiente de avaliação e não representa um problema funcional para o contexto de uso real da aplicação.
 
&ensp; A ausência de marcadores visuais de obrigatoriedade nos campos do formulário (como asterisco ou destaque de cor) gerou incerteza para pelo menos 1 participante. Esse tipo de feedback visual é previsto nas heurísticas de Nielsen sob o princípio de visibilidade do estado do sistema e prevenção de erros, e sua implementação é de baixo custo técnico com alto impacto na experiência de preenchimento.

**Tarefa 3 — Registro de Óbito com Evidência Obrigatória**
 
**Enunciado:** *Suponha que você é um capataz e encontrou um animal morto no pasto. Utilize o sistema para registrar o óbito, sabendo que é necessário anexar uma foto como comprovação.*
 
**Etapas, Expectativas e Ocorrências:**
 
| **Etapa** | **Descrição** | **Expectativa** | **Ocorrências Consolidadas** |
|---|---|---|---|
| 1 | Navegar até Manejo/Registros e selecionar o tipo Óbito | Navegar sem dificuldade | Todos navegaram sem dificuldade; 1 participante identificou problema de responsividade ao acessar a seção |
| 2 | Preencher os campos: local, categoria, quantidade e motivo | Preencher campos sem dificuldade | Maioria preencheu sem problemas; 1 participante sugeriu adicionar opção "Outros" no dropdown de motivo da morte |
| 3 | Anexar foto de comprovação | Anexar imagem sem dificuldade | Todos conseguiram anexar foto; 2 participantes identificaram que o campo não aceita vídeos, apenas fotos |
| 4 | Utilizar transcrição de voz e submeter o registro | Usar recurso de voz sem dificuldade | 5 participantes não conseguiram usar transcrição no iOS ou ficaram confusos com a presença de mais de um campo de transcrição |
 
**Resultados Gerais:**
 
| **Resultado** | **Quant. Usuários** | **%** |
|---|---|---|
| Conseguiu com sucesso | 5 | 45,5% |
| Conseguiu com dificuldade | 5 | 45,5% |
| Não conseguiu | 0 | 0% |
| Não Testou | 1 | 9,1% |
 
**Análise Técnica:**
 
&ensp; A Tarefa 3 reforçou a questão da transcrição de voz em iOS, agora com maior incidência, 5 participantes encontraram dificuldades. Como já mencionado na análise da Tarefa 2, esse comportamento não impacta o uso real da aplicação, uma vez que o capataz operará com dispositivos Android. Adicionalmente, a presença de múltiplos campos de transcrição de voz no formulário de óbito estava gerando confusão sobre qual campo transcreve qual informação. A solução adotada foi consolidar a experiência de voz em um único campo, tornando o fluxo mais direto e menos ambíguo.
 
&ensp; Também foi identificada uma limitação no campo de anexo: o sistema aceitava apenas imagens. Em contexto de campo pecuário, vídeos curtos e fotos diretas da câmera são formas práticas de registrar a evidência de um óbito. A solução implementada foi ampliar o suporte do campo de anexo para aceitar fotos da galeria, fotos tiradas diretamente pela câmera e vídeos, tornando o registro de comprovação mais flexível e adequado à realidade de uso em campo.
 
&ensp; O Usuário Especialista não conseguiu identificar que o campo de relato do problema era obrigatório, reforçando a necessidade de marcadores visuais de obrigatoriedade já apontada na Tarefa 2. A correção foi aplicada com a adição de marcadores nos campos obrigatórios de ambos os formulários.

**Tarefa 4 — Registro de Movimentação Offline e Sincronização Automática**
 
**Enunciado:** *Suponha que você é um capataz em campo, em uma área sem sinal de internet, e precisa registrar a transferência de animais entre retiros. Utilize o sistema para criar esse registro mesmo sem conexão e verifique se ele é sincronizado automaticamente quando a internet voltar.*
 
**Etapas, Expectativas e Ocorrências:**
 
| **Etapa** | **Descrição** | **Expectativa** | **Ocorrências Consolidadas** |
|---|---|---|---|
| 1 | Com o dispositivo em modo offline, navegar até Registrar Transferência | Navegar sem dificuldade mesmo sem internet | Todos os participantes que realizaram a tarefa conseguiram navegar sem bugs ou dificuldades no modo offline |
| 2 | Preencher os campos obrigatórios | Preencher campos sem dificuldade | Todos preencheram com sucesso |
| 3 | Confirmar o registro e verificar indicador de "Pendente sincronização" | Criar o registro e visualizar o banner de pendência | Maioria criou o registro com sucesso; 2 participantes observaram um delay perceptível na confirmação; 1 participante conseguiu criar o registro mas encontrou problema na etapa seguinte |
| 4 | Retornar ao modo online e sincronizar o registro | Sincronização automática sem dificuldades | 1 participante não conseguiu realizar a sincronização; os demais sincronizaram sem problemas |
 
**Resultados Gerais:**
 
| **Resultado** | **Quant. Usuários** | **%** |
|---|---|---|
| Conseguiu com sucesso | 8 | 72,7% |
| Conseguiu com dificuldade | 0 | 0% |
| Não conseguiu | 1 | 9,1% |
| Não Testou | 2 | 18,2% |
 
**Análise Técnica:**
 
&ensp; A Tarefa 4 apresentou resultados majoritariamente positivos, validando o funcionamento do mecanismo offline-first como o principal diferencial técnico da PecSync. Oito de nove participantes que realizaram a tarefa completaram o fluxo com sucesso, incluindo o Usuário Especialista, o que indica que a arquitetura PWA está funcional e compreensível para diferentes perfis.
 
&ensp; A falha isolada de 1 participante na etapa de sincronização foi investigada pela equipe e atribuída a um estado inconsistente do dispositivo utilizado durante o teste, sem indicação de bug reproduzível no sistema. O delay perceptível relatado por 2 participantes motivou a adição de um indicador de progresso mais explícito durante a sincronização, aprimorando o feedback visual do processo.
 
&ensp; A ausência dos Usuários Finais do Domínio nesta tarefa é uma lacuna a ser considerada: por não terem validado o fluxo offline, não foi possível coletar a percepção do Gerente e do Supervisor sobre o mecanismo mais crítico para o perfil do capataz em campo.

**Tarefa 5 — Abertura de Chamado de Manutenção**
 
**Enunciado:** *Suponha que você é um capataz e identificou um grande buraco na cerca do retiro. Utilize o sistema para abrir um chamado de manutenção descrevendo o problema e, em seguida, verifique se o chamado foi registrado corretamente.*
 
**Etapas, Expectativas e Ocorrências:**
 
| **Etapa** | **Descrição** | **Expectativa** | **Ocorrências Consolidadas** |
|---|---|---|---|
| 1 | Navegar até a seção de Chamados | Localizar a seção sem dificuldade | 8 participantes encontraram dificuldade porque a seção de chamados não possui aba própria e está integrada à tela de tarefas; 3 participantes não encontraram problema |
| 2 | Selecionar a opção de novo chamado e preencher título e descrição | Preencher os campos sem dificuldade | Após localizar a seção, todos os participantes conseguiram preencher os campos corretamente |
| 3 | Confirmar o envio do chamado | Enviar sem dificuldade | 1 participante não conseguiu identificar quais campos eram obrigatórios; os demais confirmaram sem problema |
| 4 | Verificar o chamado na lista com status inicial | Verificar o registro com facilidade | Todos conseguiram verificar o chamado após a criação |
 
**Resultados Gerais:**
 
| **Resultado** | **Quant. Usuários** | **%** |
|---|---|---|
| Conseguiu com sucesso | 3 | 27,3% |
| Conseguiu com dificuldade | 8 | 72,7% |
| Não conseguiu | 0 | 0% |
 
**Análise Técnica:**
 
&ensp; A Tarefa 5 foi a que apresentou maior incidência de dificuldade entre todas as tarefas avaliadas: oito de onze participantes encontraram problemas na navegação inicial, e esse problema foi consistente entre todos os perfis, incluindo o Usuário Especialista e o Usuário Final do Domínio. O padrão é claro: a ausência de uma entrada de navegação dedicada para chamados de manutenção violava o princípio de reconhecimento em vez de recordação das heurísticas de Nielsen, o usuário precisava descobrir por conta própria que os chamados estavam subordinados à tela de tarefas, ao invés de encontrá-los em um ponto de acesso previsível.
 
&ensp; A solução implementada foi a criação de uma aba própria para chamados na navegação principal do capataz, separando visualmente os dois conceitos que têm natureza distinta: tarefas são atividades programadas delegadas pelo supervisor, enquanto chamados são ocorrências reportadas pelo capataz. Essa separação facilita a descoberta e reflete a diferença semântica entre os dois tipos de interação do usuário com o sistema.

**Tarefa 6 — Criação de Tarefa Operacional pelo Supervisor**
 
**Enunciado:** *Suponha que você é um supervisor e precisa designar uma atividade de vacinação para o Retiro Aroeira, com prioridade alta, a ser realizada amanhã. Utilize o sistema para cadastrar essa tarefa.*
 
**Etapas, Expectativas e Ocorrências:**
 
| **Etapa** | **Descrição** | **Expectativa** | **Ocorrências Consolidadas** |
|---|---|---|---|
| 1 | Acessar a aplicação pelo fluxo de Supervisor (nome e senha) | Fazer login sem dificuldade | Todos acessaram sem dificuldade; 2 participantes confundiram o rótulo "Supervisor" com um botão clicável, quando o botão correto era "Continuar" |
| 2 | Navegar até "Designar tarefas" e selecionar criar nova tarefa | Localizar a seção com facilidade | Todos navegaram sem dificuldades para encontrar o campo de tarefas |
| 3 | Preencher título, descrição, data, prioridade e retiro | Preencher o formulário sem dificuldade | Todos preencheram os campos sem dificuldade |
| 4 | Salvar a tarefa e verificar a listagem | Tarefa criada e visível com dados corretos | 5 participantes ficaram confusos ao preencher o campo "Status" na criação da tarefa; 1 participante também encontrou dificuldade para fechar o banner de detalhes da tarefa |
 
**Resultados Gerais:**
 
| **Resultado** | **Quant. Usuários** | **%** |
|---|---|---|
| Conseguiu com sucesso | 4 | 36,4% |
| Conseguiu com dificuldade | 7 | 63,6% |
| Não conseguiu | 0 | 0% |
 
**Análise Técnica:**
 
&ensp; A Tarefa 6 apresentou dois problemas distintos. O primeiro foi um problema de affordance na tela de login do Supervisor: o rótulo textual "Supervisor" estava sendo interpretado como elemento interativo por 2 participantes, quando na verdade o botão de avanço era "Continuar". A hierarquia visual da tela foi revisada para tornar o botão de ação mais proeminente em relação aos demais elementos, eliminando a ambiguidade.
 
&ensp; O segundo problema, mais frequente, era a presença do campo "Status" no formulário de criação de tarefas. Para o usuário, o status de uma tarefa recém-criada deveria ser implicitamente "Em aberto" ou "Pendente", não um campo a ser preenchido ativamente. A solução adotada foi remover o campo "Status" do formulário de criação e atribuí-lo automaticamente, deixando sua edição disponível apenas na visualização ou edição posterior da tarefa.

**Tarefa 7 — Consulta e Exportação de Dados do Rebanho**
 
**Enunciado:** *Suponha que você é um supervisor e precisa analisar as movimentações de rebanho do mês atual e exportar esses dados para uma análise externa. Utilize o sistema para filtrar os dados por tipo de registro e período e realizar a exportação.*
 
**Etapas, Expectativas e Ocorrências:**
 
| **Etapa** | **Descrição** | **Expectativa** | **Ocorrências Consolidadas** |
|---|---|---|---|
| 1 | Acessar o painel de Dados do Rebanho/Relatórios | Acessar o painel sem dificuldade | Todos os participantes acessaram o painel sem dificuldades |
| 2 | Aplicar filtros por tipo de registro e intervalo de datas | Aplicar filtros sem dificuldade | Todos conseguiram aplicar os filtros corretamente |
| 3 | Verificar se os dados são atualizados conforme os filtros | Visualizar os dados filtrados | Todos visualizaram os registros corretamente após a aplicação dos filtros |
| 4 | Exportar os dados e verificar o arquivo gerado | Exportar sem dificuldade e validar o conteúdo | Todos exportaram com sucesso e os dados do arquivo corresponderam aos filtros aplicados |
 
**Resultados Gerais:**
 
| **Resultado** | **Quant. Usuários** | **%** |
|---|---|---|
| Conseguiu com sucesso | 11 | 100% |
| Conseguiu com dificuldade | 0 | 0% |
| Não conseguiu | 0 | 0% |
 
**Análise Técnica:**
 
&ensp; A Tarefa 7 foi a única entre as sete avaliadas em que todos os participantes, sem exceção, concluíram com sucesso e sem dificuldades relatadas. Esse resultado valida o fluxo de consulta e exportação de dados como o ponto de maior maturidade de usabilidade da aplicação na Sprint 5. A interface de filtros e o mecanismo de geração do arquivo de exportação mostraram-se intuitivos para perfis técnicos e não técnicos, incluindo os Usuários Finais do Domínio.
 
&ensp; O resultado positivo desta tarefa é especialmente relevante porque o fluxo de exportação é voltado ao perfil do Gerente e do Supervisor, usuários que tomam decisões com base nos dados consolidados. A confirmação de que esse fluxo funciona corretamente para todos os perfis testados, incluindo o Gerente da BrPec, indica que a entrega de valor central da PecSync para a camada gerencial está adequadamente implementada.

**Consolidação dos Resultados**

&ensp; A análise consolidada das sete tarefas avaliadas revela um panorama heterogêneo de usabilidade, com desempenhos que variam significativamente conforme a complexidade do fluxo e a clareza da arquitetura de informação da interface. O gráfico a seguir sintetiza as taxas de sucesso por tarefa, distribuídas entre as categorias Sucesso, Com dificuldade, Não conseguiu e Não testou:

<div align="center">
  <sup>Figura 86 – Gráfico de taxa de sucesso por tarefa.</sup>
  <br>
  <img src="../assets/documentação/design/testes/grafico-taxasucesso.png" width="70%" alt="Taxa de Sucesso por Tarefa">
  <br>
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

&ensp; Os problemas identificados em cada tarefa foram mapeados segundo as heurísticas de Nielsen, permitindo identificar quais princípios de usabilidade foram mais sistematicamente violados ao longo da avaliação. As heurísticas com maior incidência de violações foram H5 (Prevenção de erros), H6 (Reconhecimento ao invés de memorização) e H4 (Consistência e padrões), concentradas especialmente nas tarefas T1, T2, T5 e T6. O mapa de calor a seguir detalha essa distribuição por tarefa:

<div align="center">
  <sup>Figura 87 – Mapa de calor sobre as heurísticas de Nielsen violadas por tarefa.</sup>
  <br>
  <img src="../assets/documentação/design/testes/grafico-heuristicas.png" width="70%" alt="Heurísticas de Nielsen violadas por tarefa">
  <br>
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

&ensp; Em conjunto, os resultados dos testes de guerrilha indicam que a PecSync apresenta fluxos consolidados e bem recebidos pelos participantes, com destaque para a exportação de dados (T7) e o mecanismo offline (T4), ao mesmo tempo em que evidenciam oportunidades de melhoria concentradas na navegação e na comunicação de estado da interface, aspectos que foram endereçados pelas correções implementadas ao longo do sprint. Os registros completos de cada sessão, incluindo observações individuais por participante, estão disponíveis na [Planilha de Testes de Guerrilha](https://docs.google.com/spreadsheets/d/1rDXxQuIgAD-QPmQsjqmhyQoaBSl0BHPTpAvD6X148rQ/edit?usp=sharing)

### 5.2.2. Relatório de testes SUS (System Usability Scale)
&ensp; O questionário System Usability Scale (SUS) é aplicado com o objetivo de mensurar, de forma quantitativa, a percepção de usabilidade dos usuários que testaram o sistema. O SUS é uma escala padronizada criada por John Brooke em 1986, amplamente utilizada na indústria por equilibrar rigor científico com simplicidade de aplicação, avaliando três critérios centrais: efetividade (se os usuários conseguem completar seus objetivos), eficiência (quanto esforço é necessário para isso) e satisfação (se a experiência foi agradável).

&ensp; O questionário é composto por 10 afirmações, cada uma respondida em uma escala Likert de 1 (Discordo Totalmente) a 5 (Concordo Totalmente). Cinco afirmações são formuladas de maneira positiva e cinco de maneira negativa, alternadas propositalmente para evitar respostas automáticas (viés de aquiescência).

&ensp; Para o teste da PecSync, o formulário foi aplicado a 9 participantes que utilizaram o sistema e, em seguida, responderam o questionário.

#### 5.2.2.1 Metodologia do cálculo

&ensp; Cada participante recebe uma pontuação calculada em quatro passos: Nas perguntas ímpares (1, 3, 5, 7 e 9, as positivas), subtrai-se 1 da pontuação dada pelo usuário; nas pares (2, 4, 6, 8 e 10, as negativas), subtrai-se de 5 a pontuação dada. Por exemplo, se o usuário atribui 3, o cálculo será 5 - 3 = 2. Somando os dez valores resultantes chega-se a uma pontuação bruta de até 40 pontos, que multiplicada por $2,5$ vira a nota final do participante, numa escala de 0 a 100. Repetimos essa conta para os 9 participantes e a pontuação da PecSync é a média simples entre as 9 notas.

&ensp; No entanto, o número isolado não diz muita coisa sem um ponto de comparação. A literatura aponta 68 como a média geral do SUS: ficar abaixo disso já é sinal de que a usabilidade precisa de atenção, e abaixo de 50 o problema deixa de ser "atenção" e passa a ser prioridade. Para ganhar mais granularidade, também classificamos cada nota numa escala de A a F: 
- **A**: 80,3 ou mais (excelente)
- **B/C**: fica entre 68 e 80,2 (boa, acima da média)
- **D**: entre 51 e 67,9 (aceitável, porém abaixo da média)
- **F**: 50 ou menos (ruim, com problemas sérios)

#### 5.2.2.2 Resultados

&ensp; A pontuação média do sistema PecSync foi de 77.8 pontos, valor superior à média de referência da literatura (68 pontos), o que indica uma percepção de usabilidade boa e acima da média do mercado. O gráfico a seguir resume as pontuações médias atribuídas a cada pergunta no teste SUS, permitindo visualizar de forma mais clara como as respostas se distribuíram entre os diferentes itens analisados.

<div align="center">
  <sup>Figura 88 –Gráfico perguntas x score avaliadas no teste SUS.</sup>
  <br>
  <img src="../assets/documentação/design/testes/grafico-tarefas.png" width="70%" alt="Gráfico perguntas x score avaliadas no teste SUS">
  <br>
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

&ensp; Já o próximo gráfico apresenta a distribuição da média das respostas entre os participantes, ajudando a identificar o comportamento geral do grupo e analisar a consistência das avaliações registradas.

<div align="center">
  <sup>Figura 89 – Gráfico de participantes x scores no teste SUS.</sup>
  <br>
  <img src="../assets/documentação/design/testes/grafico-participantes.png" width="70%" alt="Gráfico de participantes x scores no teste SUS">
  <br>
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

#### 5.2.2.3 Conclusões

Os resultados do SUS indicam que a PecSync já apresenta uma percepção geral positiva de usabilidade, estando 10 pontos acima da média de referência. Do mesmo modo, o valor obtido também evidencia que a experiência ainda pode ser refinada em aspectos específicos do fluxo. Em especial, as respostas das questões do questionário apontam que os pontos que mais pesam na avaliação estão ligados à confiança na interface, à sensação de complexidade em algumas etapas e à necessidade de tornar os caminhos de uso mais claros e previsíveis. Isso mostra que o principal próximo passo é melhorar a aparência da solução e revisar os fluxos que podem gerar dúvida ou esforço desnecessário, reduzindo a carga cognitiva do usuário e fortalecendo a sensação de segurança durante o uso. 

Assim, o teste não só valida a proposta da PecSync como também ajuda a mapear com mais precisão quais pontos da experiência precisam evoluir para sustentar uma adoção mais fluida no contexto operacional.

### 5.5.3. Pontos de Melhoria

&ensp; A partir dos testes de usabilidade descritos acima, foram levantados diversos pontos de melhoria na PecSync. Cada ponto foi classificado quanto à sua prioridade, seguindo a escala de severidade de Nielsen: **0 - Sem Importância** (não afeta a operação; não é considerado um problema de usabilidade), **1 - Cosmético** (não há necessidade imediata de correção, a menos que haja tempo disponível), **2 - Simples** (problema de baixa prioridade, mas deve ser reparado), **3 - Grave** (problema de alta prioridade, deve ser reparado) e **4 - Catastrófico** (crítico, deve ser reparado antes da disponibilização do produto).

| Descrição | Prioridade |
|---|---|
| Remover o bloco de confirmação da função do usuário na tela de login | Catastrófico |
| Substituir a aba "Perfil" pela aba "Chamados" e remover o acesso a chamados de dentro da aba "Tarefas" | Catastrófico |
| Adicionar indicador de asterisco (*) nos campos obrigatórios dos formulários de criação de registros, tarefas e chamados | Grave |
| Aprimorar a seção de histórico de registros, limitando a exibição a 10 ou 15 registros por página | Grave |
| Reduzir o formulário de óbito para um único campo de texto, eliminando a duplicidade existente | Grave |
| Adicionar opção de exibir/ocultar a senha (ícone de "olho") nos campos de autenticação | Grave |
| Remover o campo "status" do formulário de criação de tarefa | Grave |
| Adicionar o filtro por retiro na exportação de relatórios, além de atalhos de período como "últimos 7 dias" e "últimos 30 dias" | Grave |
| Exibir os campos de retiro de origem e destino ao selecionar o tipo "saída/entrada interna" em movimentação, em conformidade com a modelagem do banco de dados | Simples |
| Tornar a logo da PecSync clicável em todas as interfaces, redirecionando para a página inicial | Simples |
| Converter o campo de motivo do óbito de seleção única para uma lista de seleção múltipla (checklist) | Simples |
| Corrigir o modal de detalhes da tarefa, que não fecha ao ser arrastado para baixo | Simples |
| Permitir o cadastro de mais de uma categoria de gado, com suas respectivas quantidades, nos registros de nascimento, morte e transferência | Simples |
| Renomear o termo "movimentação" para "transferência" na interface de manejo | Cosmético |
| Renomear o termo "óbito" para "morte" na interface de manejo | Cosmético |
| Aprimorar o layout da aba de manejo, padronizando o tamanho dos ícones e o espaçamento entre os elementos | Cosmético |
| Padronizar a nomenclatura das caixas de texto livre para sempre "observação" | Cosmético |
| Substituir o símbolo utilizado para representar óbito, atualmente associado visualmente ao ícone do PIX | Sem importância |
| Remover o horário e os ícones exibidos no canto superior direito das interfaces administrativas | Sem importância |

&ensp; Todos os pontos de melhoria listados acima foram testados e implementados pela equipe ao longo da sprint 5.

# <a name="c6"></a>6. Estudo de Mercado e Plano de Marketing 

## 6.1 Resumo Executivo

&ensp; A partir da análise do contexto da BrPec Agropecuária S.A., identificou-se uma oportunidade relevante no mercado de soluções digitais voltadas ao agronegócio, especialmente no segmento da pecuária de larga escala. Embora o projeto tenha a BrPec como parceira inicial, os problemas observados, como registros manuais, baixa integração entre campo e escritório, retrabalho na consolidação dos dados e dificuldade de rastreabilidade,  representam desafios recorrentes em fazendas de médio e grande porte que ainda dependem de processos pouco digitalizados, realidade que caracteriza aproximadamente 60% dos produtores rurais brasileiros, segundo pesquisa da Embrapa, Sebrae e Inpe de 2020 <sup>[44](#ref44)</sup>. 

&ensp; Diante desse problema, foi proposta a PecSync, uma aplicação web voltada à centralização da gestão de tarefas operacionais, chamados de infraestrutura e do registro de eventos zootécnicos, como nascimentos, mortes, transferências. A solução foi concebida considerando as condições reais da operação no campo, incluindo a limitação de conectividade em áreas rurais e a necessidade de uso por diferentes perfis de usuários, como capatazes, supervisores, gerentes e equipe de infraestrutura.

&ensp;  O principal diferencial da PecSync é o funcionamento offline com sincronização posterior, que permite o uso contínuo mesmo em áreas rurais com conectividade limitada. Como diferenciais complementares, destacam-se o registro digital de informações diretamente na origem, o envio de evidências por texto, imagens e vídeo, o acompanhamento das informações por supervisores e a exportação de relatórios em formatos estruturados, como CSV/Excel. Além disso, a aplicação busca reduzir o retrabalho, ampliar a confiabilidade dos dados e melhorar a comunicação entre campo e escritório.

&ensp; A PecSync busca modernizar o fluxo informacional da BrPec, fortalecer a rastreabilidade do rebanho, melhorar a eficiência operacional e sustentar a tomada de decisão gerencial com base em dados organizados, acessíveis e confiáveis.

## 6.2 Análise de Mercado

&ensp; A análise de mercado a seguir examina o ambiente no qual a PecSync se insere, contextualizando o setor, dimensionando o mercado e identificando as tendências que influenciam a adoção de soluções digitais na pecuária bovina brasileira.

### 6.2.1. Visão Geral do Setor

&ensp; O Brasil detém o maior rebanho bovino comercial do mundo, com 238,2 milhões de cabeças segundo o IBGE (Pesquisa da Pecuária Municipal, 2024)<sup>[27](#ref27)</sup>, número que supera a própria população do país em 12%<sup>[28](#ref28)</sup>. Essa escala torna a gestão eficiente do rebanho um fator crítico. O setor de gestão digital da pecuária, no qual a PecSync se insere, fica na intersecção entre agronegócio e tecnologia da informação, enfrentando desafios de sanidade animal, rastreabilidade, sustentabilidade e produtividade.

&ensp; A rastreabilidade animal é uma exigência crescente nesse contexto. O Sistema Brasileiro de Identificação Individual de Bovinos e Búfalos (SISBOV), instituído pelo MAPA, exige o registro e monitoramento dos animais desde o nascimento até o abate<sup>[29](#ref29)</sup>. Em dezembro de 2024, o MAPA lançou o PNIB, com a meta de rastrear 100% do rebanho até 2032<sup>[30](#ref30)</sup>, ampliando a necessidade de registros digitais de movimentações.

&ensp; Tecnologicamente, o setor avança rumo à Pecuária 4.0, conceito relacionado à digitalização de processos, sensores e integração de dados<sup>[31](#ref31)</sup>. Nessa jornada, plataformas de gestão operacional cumprem o papel de digitalizar registros zootécnicos, coordenar tarefas e gerenciar chamados de manutenção, criando uma base mais organizada para decisões gerenciais.

### 6.2.2. Tamanho e Crescimento do Mercado

&ensp; Apesar do porte do setor, a adoção de ferramentas digitais de gestão ainda é limitada. Segundo o Radar Agtech Brasil 2024, apenas 41,5% das agritechs atuam "dentro da porteira", e a categoria de gestão de propriedade rural conta com 157 empresas em um universo de 1.972 startups ativas<sup>[32](#ref32)</sup>, nicho ainda em formação frente à escala do setor. A pesquisa Agricultura Digital no Brasil (Embrapa, Sebrae e Inpe, 2020) aponta que apenas 40% dos produtores utilizam ferramentas digitais para gestão<sup>[33](#ref33)</sup>, evidenciando um mercado de grande dimensão ainda não digitalizado.

&ensp; Os indicadores macroeconômicos reforçam essa oportunidade. Em 2024, a produção de carne bovina atingiu 10,2 milhões de toneladas, as exportações somaram US$ 12,83 bilhões (crescimento de 21,7% sobre 2023)<sup>[34](#ref34)</sup> e foram abatidas 39,27 milhões de cabeças, aumento de 15,2% (IBGE)<sup>[35](#ref35)</sup>. No primeiro trimestre de 2025, o PIB do setor pecuário cresceu 8,50%, com projeção de que o agronegócio atinja R$ 3,79 trilhões no ano (CNA)<sup>[36](#ref36)</sup>. Esse crescimento amplia a escala das operações e a necessidade de controle informacional estruturado.

&ensp; O crescimento produtivo também se reflete no ecossistema de inovação: o número de agritechs mapeadas cresceu mais de 75% entre 2019 e 2024<sup>[32](#ref32)</sup>, indicando que a demanda por soluções digitais acompanha a expansão da atividade.

### 6.2.3. Tendências de Mercado

&ensp; Identificaram-se três tendências que moldam a adoção de soluções digitais na pecuária e impactam o posicionamento da PecSync.

**1. Digitalização operacional e Pecuária 4.0**

&ensp; O registro em papel e a redigitação em planilhas ainda comprometem a confiabilidade e a agilidade dos dados operacionais. Segundo a pesquisa Agricultura Digital no Brasil (Embrapa/Sebrae/Inpe, 2020), 84% dos produtores já utilizam ao menos uma tecnologia digital no processo produtivo, porém o uso de softwares especializados de gestão permanece baixo<sup>[33](#ref33)</sup>. Esse descompasso cria espaço para plataformas como a PecSync.

**2. Rastreabilidade como exigência regulatória e de mercados importadores**

&ensp; O lançamento do PNIB em 2024 formalizou a rastreabilidade individual como política pública obrigatória, com meta de cobertura total do rebanho até 2032<sup>[29](#ref29)</sup><sup>[30](#ref30)</sup>. O plano exige identificação padronizada e reforça a importância de documentar movimentações, nascimentos e óbitos de forma estruturada. Paralelamente, mercados importadores têm ampliado exigências sobre origem e histórico do rebanho; segundo a Febrac, compradores internacionais já tratam a rastreabilidade como condição de acesso a mercados mais valorizados<sup>[39](#ref39)</sup>.

**3. Renovação geracional e busca por modernização**

&ensp; Conforme a consultoria Fruto Agrointeligência, a idade média dos produtores rurais brasileiros é de aproximadamente 46 anos, inferior à de concorrentes como Estados Unidos e Europa<sup>[38](#ref38)</sup>. Com gestores mais jovens assumindo a administração das fazendas, cresce a disposição para modernizar processos. Ainda assim, essa abertura tecnológica aparece sobretudo no perfil decisor; usuários de campo, como capatazes, podem ter letramento digital básico<sup>[7](#ref7)</sup>, o que exige interfaces simples para viabilizar a adoção.

## 6.3 Público-Alvo

&ensp; A definição do público-alvo constitui etapa essencial para o direcionamento estratégico de qualquer solução digital. Nesta seção, apresentam-se a segmentação do mercado potencial da PecSync e o perfil demográfico e comportamental dos compradores e usuários da plataforma.

### 6.3.1. Segmentação de Mercado

&ensp; A PecSync é uma aplicação web desenvolvida sob medida para a BrPec Agropecuária S.A., direcionada a operações de pecuária bovina de corte organizadas em retiros, com unidades de campo distribuídas e múltiplos níveis de gestão. A arquitetura atual foi estruturada para o modelo operacional da BrPec, sem arquitetura multi-tenant. Portanto, o dimensionamento de mercado não pressupõe assinatura em massa, mas aponta potencial de comercialização futura por venda consultiva, com implantação em operações semelhantes.

&ensp; O mercado potencial pode ser compreendido em três recortes. O mercado total endereçável (TAM) corresponde às propriedades brasileiras com pecuária bovina de corte, em um país com 238,2 milhões de cabeças e aproximadamente 2,5 milhões de estabelecimentos agropecuários<sup>[40](#ref40)</sup>. O mercado disponível (SAM) restringe-se a estabelecimentos de médio e grande porte, com pelo menos 500 hectares de pastagens, que concentram cerca de 46% do rebanho nacional<sup>[40](#ref40)</sup>. O mercado-alvo imediato (SOM) envolve operações no Centro-Oeste, especialmente em Mato Grosso e Mato Grosso do Sul<sup>[27](#ref27)</sup>, com processos manuais e estrutura semelhante à da BrPec.

&ensp; Dentro desse recorte, há dois perfis de adoção. O primeiro corresponde a fazendas que ainda operam no papel, para as quais a PecSync funciona como porta de entrada digital. O segundo corresponde a fazendas com digitalização parcial, que já usam planilhas ou softwares isolados, mas sem integração entre campo e escritório.

### 6.3.2. Perfil do Público-Alvo

&ensp; O perfil dos usuários da PecSync foi detalhado na seção 2.2 por meio de quatro personas: José Silva (capataz), Maurício Gomes (supervisor), Rafael Lopes (gerente) e Antônio Oliveira (time de infraestrutura), cada um com dores e motivações mapeadas em profundidade. Nesta subseção, caracteriza-se o público comprador sob perspectiva de mercado.

&ensp; O comprador típico é o gestor ou proprietário de uma empresa agropecuária de médio ou grande porte. Conforme a consultoria Fruto Agrointeligência, a idade média dos produtores rurais brasileiros é de 46 anos<sup>[38](#ref38)</sup>, o que indica um perfil decisor com abertura gradual à tecnologia. Sua principal dor é a perda de controle operacional à medida que a fazenda cresce: quanto mais retiros, animais e colaboradores, maior a dependência de registros manuais e maior o risco de inconsistências. Esse público busca reduzir retrabalho, melhorar rastreabilidade e gerar relatórios para decisão.

&ensp; Demograficamente, esse comprador concentra-se no Centro-Oeste, onde grandes distâncias entre retiros e sede intensificam os desafios de comunicação. Comportamentalmente, tende a validar soluções por resultados práticos, como redução de tempo e diminuição de erros. A pesquisa SAE reforça esse padrão ao apontar que 34% dos profissionais do agro consideram a acessibilidade a diferentes faixas etárias e portes como critério fundamental na escolha de ferramentas digitais<sup>[41](#ref41)</sup>.

## 6.4 Posicionamento e Branding

&ensp; Esta seção apresenta a proposta de valor da PecSync e o seu posicionamento frente ao mercado, articulando os atributos que diferenciam a solução das alternativas existentes e definindo a identidade pretendida da marca.

### 6.4.1. Proposta de Valor

&ensp; A PecSync entrega como valor central a eliminação do intervalo entre o registro do dado no campo e a sua disponibilização como informação gerencial acionável. Em uma operação que envolve aproximadamente 240 colaboradores distribuídos em retiros separados por até 70 km da sede, e com plano de expansão para 3.500 cabeças de gado, a consolidação manual de informações representa um gargalo que escala proporcionalmente ao crescimento do rebanho.

&ensp; Conforme identificado no Value Proposition Canvas (seção 2.1.4), o modelo vigente dissocia o momento de coleta do dado da sua consolidação, gerando atrasos, erros de transcrição e perda de informações críticas. A PecSync atua sobre essa lacuna ao capturar o registro no ponto de origem e disponibilizá-lo com menor atraso após sincronização, por meio de interfaces adaptadas ao grau de letramento digital de cada perfil (seção 2.2)<sup>[7](#ref7)</sup>. O funcionamento offline permite continuidade operacional mesmo em áreas com conectividade limitada.

&ensp; Dessa forma, a proposta de valor reside em converter uma operação que hoje depende de ciclos manuais fragmentados em um fluxo digital mais contínuo, no qual os eventos zootécnicos registrados no campo passam a alimentar a gestão com menos retrabalho e menor risco de inconsistências informacionais.


### 6.4.2. Posicionamento e Diferenciação 

&ensp; A PecSync pretende ser percebida como uma plataforma de gestão pecuária acessível e especializada em operações hierárquicas de retiro, que prioriza a simplicidade de uso no campo sem comprometer a profundidade informacional exigida pela gestão.

&ensp; No cenário competitivo mapeado na análise de 5 Forças de Porter (seção 2.1.1), identificaram-se concorrentes diretos e indiretos. Entre os diretos, a JetBov lidera o setor com mais de 14 milhões de animais gerenciados, oferecendo controle financeiro, gestão de pastagens e inteligência artificial<sup>[42](#ref42)</sup>; o Farmin disponibiliza gestão integrada com ênfase em indicadores reprodutivos<sup>[43](#ref43)</sup>. Ambas operam em modelo SaaS direcionado a pecuaristas individuais e consultores, porém não oferecem arquitetura de permissões hierárquicas por nível de letramento nem integração nativa de chamados de manutenção, lacunas que limitam sua adequação a operações corporativas com múltiplos perfis de usuário como a BrPec. Entre os indiretos, planilhas eletrônicas e cadernos de campo representam a alternativa real e atual. Embora tenham custo zero, esses instrumentos fragmentam a informação entre retiros, exigem redigitação manual e não oferecem rastreabilidade, tornando a gestão reativa e vulnerável a inconsistências.

&ensp; A diferenciação da PecSync foi construída sobre três atributos: permissões por nível hierárquico, integração nativa de chamados de manutenção e foco em acessibilidade cognitiva para usuários com letramento digital básico. A identidade pretendida é a de uma solução corporativa que traduz complexidade operacional em fluxos visuais objetivos, posicionando-se não como software genérico de fazenda, mas como infraestrutura digital para operações de retiro em escala.

## 6.5 Business Model Canvas 


&ensp; O Business Model Canvas da PecSync foi elaborado considerando que a solução, no estágio atual, é mais adequada a um modelo de venda corporativa e implantação assistida do que a um SaaS de autosserviço. A aplicação foi desenvolvida a partir do contexto da BrPec, mas o problema observado não é exclusivo da parceira: fazendas e grupos pecuários com múltiplos retiros, equipes distribuídas e registros manuais enfrentam dificuldades parecidas para consolidar informações de campo. Por isso, o modelo considera venda direta, configuração da operação, treinamento dos usuários e expansão gradual conforme a adesão da fazenda. Os nove blocos são apresentados a seguir.

<div align="center">
  <sup>Figura 90 – Imagem do Business Model Canvas.</sup>
  <br>
  <img src="../assets/documentação/negócios/business_model_canvas.png" width="100%" alt="Imagem do Business Model Canvas.">
  <br>
  <sup>Fonte: Próprios autores (2026).</sup>
</div>

### Proposta de valor 

&ensp; A proposta de valor da PecSync está em registrar a informação operacional ainda no campo, reduzindo a dependência de boletas em papel e de redigitação posterior em planilhas. A plataforma organiza eventos zootécnicos, tarefas e chamados em um fluxo único, permitindo que supervisores e gerentes acompanhem a operação com menos atraso. O uso em dispositivos móveis, o funcionamento em baixa conectividade e a sincronização posterior tornam a solução aderente à rotina dos retiros. Além disso, os dados passam a ficar padronizados por tipo de registro, perfil de usuário e período, facilitando análises gerenciais, rastreabilidade e auditoria interna.

### Segmentos de clientes

&ensp; O cliente comprador é composto por fazendas e grupos pecuários de médio e grande porte, especialmente aqueles com múltiplos retiros e equipes distribuídas. Esse perfil tem maior aderência porque a complexidade da operação aumenta o custo de manter registros em papel, planilhas isoladas e comunicação informal. Dentro da mesma organização, existem usuários com necessidades diferentes: capatazes e infraestrutura precisam registrar ocorrências com simplicidade; supervisores precisam acompanhar execução e consistência; gerentes precisam consultar dados consolidados para apoiar decisões.

### Canais

&ensp; A aquisição de clientes tende a ocorrer por venda direta e demonstrações práticas, pois o comprador precisa visualizar como a solução se encaixa na rotina da fazenda. A experiência com a BrPec pode servir como primeiro caso de referência para abordar operações semelhantes. Os canais mais adequados são reuniões com gestores, dias de campo, feiras do agronegócio, redes técnicas, cooperativas e indicações entre produtores. A distribuição do produto ocorre por navegador web e PWA, sem depender de instalação por loja de aplicativos, o que simplifica o acesso das equipes de campo.

### Relacionamento com clientes

&ensp; O relacionamento com clientes combina diagnóstico operacional, implantação assistida, treinamento e suporte durante a adoção. Como a solução altera parte da rotina de campo, a adesão depende de acompanhamento próximo dos usuários, principalmente nos primeiros ciclos de uso. Após a implantação, o relacionamento deve acompanhar dúvidas recorrentes, qualidade dos registros e feedbacks de capatazes, infraestrutura, supervisores e gerentes. Essa proximidade ajuda a priorizar melhorias que realmente tenham impacto na operação.

### Fontes de receita

&ensp; As fontes de receita mais coerentes com a PecSync são taxa de implantação, licença recorrente corporativa e serviços adicionais. A taxa inicial cobre diagnóstico, configuração, cadastro de retiros, usuários e fluxos. A licença recorrente pode ser calculada por retiro ativo e faixa de usuários, pois esses fatores indicam a complexidade da operação e o volume de suporte necessário. Receitas complementares podem vir de treinamentos, suporte avançado, customizações e integrações futuras com ferramentas de BI ou sistemas já utilizados pela fazenda.

### Recursos principais

&ensp; Os recursos principais incluem a plataforma PecSync, o backend em Node.js/Fastify, o banco PostgreSQL, o PWA, o Service Worker e a fila offline em IndexedDB. Além da tecnologia, o conhecimento levantado com a BrPec também é relevante, pois reúne regras de registro, perfis de usuário, dificuldades de campo, fluxos de supervisão e necessidades de gestão. Também são recursos importantes a infraestrutura em nuvem, a equipe de desenvolvimento, a documentação, os testes e os materiais de treinamento.

### Atividades principais

&ensp; As atividades principais envolvem desenvolvimento e manutenção da aplicação, configuração por cliente, suporte técnico, treinamento de usuários e melhoria contínua. A atividade comercial também exige diagnóstico da operação e demonstração prática de retorno, já que a decisão de compra tende a considerar redução de retrabalho, padronização de processos, confiabilidade da informação e facilidade de adoção pelas equipes de campo.

### Parcerias principais

&ensp; A BrPec é a principal parceira por permitir o entendimento do problema, a validação do MVP e a construção de um primeiro caso de uso. O Inteli contribui com apoio acadêmico, metodológico e técnico. Provedores de nuvem, como AWS ou equivalentes, e serviços de banco de dados sustentam a operação técnica. Fornecedores de conectividade rural, como Starlink ou alternativas adotadas pelo cliente, fazem parte do ambiente de implantação, mas não devem ser tratados como dependência exclusiva do produto. Em fases futuras, consultorias agropecuárias, associações do setor e parceiros de BI podem apoiar expansão comercial e integrações.

### Estrutura de custos

&ensp; A estrutura de custos concentra-se em desenvolvimento, manutenção, hospedagem, banco de dados, backups, monitoramento, segurança, suporte e implantação. Também devem ser considerados treinamento, documentação, deslocamentos pontuais a campo e customizações contratadas. Custos de conectividade rural devem ser separados dos custos da plataforma, salvo se forem incorporados a um pacote comercial específico. Essa distinção evita distorções na precificação e deixa claro que a PecSync cobra pelo software, pela implantação e pelo suporte, não pela infraestrutura de internet da fazenda.

## 6.6 Estratégia de Marketing

&ensp; A estratégia de marketing da PecSync foi estruturada a partir do posicionamento da solução no mercado de tecnologia para pecuária. Os quatro pilares a seguir, produto, preço, praça e promoção, detalham como a aplicação se posiciona, como será precificada, distribuída e comunicada ao seu público-alvo.

### 6.6.1 Produto/Serviço

&ensp; A PecSync foi desenvolvida como uma aplicação web voltada à centralização da gestão operacional de propriedades pecuárias organizadas em modelo de retiros, com foco no registro digital de eventos zootécnicos e no acompanhamento de tarefas realizadas no campo. Entre suas principais funcionalidades, destacam-se o registro de nascimentos, mortes e transferências de animais, a abertura e o acompanhamento de chamados operacionais, a designação de tarefas, o envio de evidências por texto, imagem e vídeo, a geração de relatórios e a exportação de planilhas.

&ensp; Como benefícios, identificou-se a redução do retrabalho causado pela redigitação de boletas em planilhas, a diminuição de inconsistências nos registros e a melhoria da comunicação entre campo e escritório. O principal diferencial da aplicação está no funcionamento offline com sincronização posterior, permitindo o uso em áreas rurais com conectividade limitada. Os registros feitos sem conexão são armazenados localmente no dispositivo e enviados ao servidor quando houver conexão disponível e o processo de sincronização for acionado.

&ensp; Sendo assim, capatazes e equipe de infraestrutura registram ocorrências e abrem chamados diretamente no campo; supervisores acompanham as informações e designam tarefas; gerentes consultam dados consolidados e exportam relatórios para apoio à decisão.

### 6.6.2 Preço

&ensp; Para a PecSync, propõe-se a adoção do modelo SaaS (Software as a Service) com licenciamento institucional recorrente. O valor seria calculado com base em variáveis como número de retiros atendidos, usuários cadastrados e pacotes de integração contratados, resultando em uma precificação proporcional ao porte e à complexidade de cada operação.

&ensp; Complementam a receita recorrente a taxa de implantação e configuração inicial, o desenvolvimento de funcionalidades personalizadas sob demanda e o suporte premium, conforme detalhado no bloco de Fontes de Receita do Business Model Canvas (seção 6.5). A calibração do valor por retiro será formalizada durante a fase de implantação assistida, com base nos custos operacionais mapeados.

&ensp; O modelo recorrente distribui os custos de manutenção, evolução e suporte ao longo do tempo, evitando investimentos pontuais elevados e tornando a solução financeiramente mais acessível. Essa estrutura garante previsibilidade financeira para a organização contratante e viabiliza a manutenção contínua da plataforma, incluindo atualizações, correções e possíveis expansões futuras.

### 6.6.3. Praça (Distribuição)

&ensp; A distribuição da PecSync será realizada por meio de acesso web, permitindo que os usuários acessem a aplicação prioritariamente por celulares no campo e por computadores ou tablets no escritório e áreas de gestão. Essa forma de disponibilização foi considerada adequada ao contexto operacional, pois permite o acesso tanto pelo escritório quanto pelos trabalhadores em campo, respeitando os diferentes ambientes de uso da solução.

&ensp; Nos retiros, a aplicação poderá ser utilizada pelos capatazes e pela equipe de infraestrutura para registrar ocorrências, movimentações do rebanho, evidências e chamados operacionais. Já no escritório ou em áreas de gestão, supervisores e gerentes poderão acompanhar dados consolidados, corrigir informações quando necessário, designar tarefas, aplicar filtros, gerar relatórios e exportar planilhas.

&ensp; Como canal principal de distribuição, será utilizado o próprio ambiente digital da aplicação, acesso controlado por autenticação individual e permissões definidas por nível hierárquico, garantindo que cada perfil visualize e opere apenas as funcionalidades correspondentes ao seu papel.

### 6.6.4. Promoção

&ensp; A estratégia de promoção da PecSync está estruturada em duas fases. Na fase inicial, com foco na adoção interna pela parceira de validação, a divulgação será conduzida por meio de relacionamento direto com os usuários da operação. Serão realizadas demonstrações práticas da aplicação, oficinas de uso com capatazes, supervisores, gerentes e equipe de infraestrutura, e validação contínua dos benefícios operacionais junto a cada perfil envolvido.

&ensp; Em uma segunda fase, voltada à expansão para outras operações agropecuárias, a estratégia priorizará três frentes. A primeira consiste em parcerias com fazendas de médio e grande porte interessadas em digitalizar sua gestão operacional. A segunda envolve a participação em eventos de tecnologia para o agronegócio, como a AgroBrasília, que em sua edição de 2025 reuniu 564 expositores, 188 mil visitantes e movimentou R$ 5,1 bilhões em negócios<sup>[45](#ref45)</sup>, consolidando-se como uma das principais vitrines de inovação do setor e representando uma oportunidade estratégica para apresentação da PecSync a decisores do segmento pecuário. A terceira frente contempla marketing de conteúdo com materiais sobre rastreabilidade, eficiência operacional e transformação digital na pecuária, direcionados a gestores e produtores rurais por meio de canais digitais.

# <a name="c7"></a>7. Conclusões e trabalhos futuros 

&ensp; Este capítulo apresenta as conclusões do projeto PecSync, desenvolvido em parceria com a BrPec Agropecuária S.A. ao longo das cinco sprints do módulo. A seção está organizada em quatro partes: o alcance dos objetivos definidos na seção 2, os pontos fortes da solução construída, as melhorias identificadas e implementadas durante a Sprint 5 e os planos de ação para trabalhos futuros. Em conjunto, essas partes oferecem uma visão consolidada do que foi entregue, do que foi aprimorado ao longo do desenvolvimento e do caminho natural de evolução da plataforma em um cenário de uso real na BrPec.

## 7.1. Alcance dos objetivos

&ensp; A PecSync foi desenvolvida em parceria com a BrPec Agropecuária S.A. em torno de sete objetivos principais: eliminar o gargalo das boletas de papel, substituir registros manuais por digitais eliminando o retrabalho de redigitação em planilhas, garantir funcionamento offline para manter a operação em áreas rurais com conectividade limitada, assegurar a rastreabilidade zootécnica de nascimentos, óbitos e transferências de forma auditável, integrar campo e escritório aproximando capatazes, supervisores e gerentes em um único fluxo informacional, promover a inclusão digital atendendo usuários com baixo letramento tecnológico e, por fim, viabilizar a exportação gerencial em CSV/Excel compatível com o layout já utilizado pela BrPec.

&ensp; A solução atingiu esses objetivos por três caminhos principais. O primeiro foi a centralização: toda a operação, do registro no campo até a análise gerencial, acontece dentro de uma única plataforma web, com interfaces distintas para cada perfil de usuário. Isso elimina a fragmentação causada pelas boletas e planilhas paralelas, tornando o fluxo rastreável de ponta a ponta e endereçando diretamente os objetivos de digitalização, rastreabilidade zootécnica e integração entre campo e escritório. 

&ensp; O segundo foi o funcionamento offline com sincronização via PWA: mesmo sem conexão, o capataz registra nascimentos, óbitos e transferências normalmente, e os dados são enviados ao servidor de forma automática quando a rede é restabelecida, com mecanismo de idempotência que evita duplicações, resolvendo o objetivo de continuidade operacional em áreas rurais com conectividade limitada. 

&ensp; O terceiro foi a digitalização completa orientada ao usuário de campo: a interface do capataz foi desenvolvida com login sem senha, botões de grande área de toque e listas suspensas em vez de campos de texto livre, reduzindo a barreira de adoção para usuários com baixo letramento digital e garantindo que a inclusão digital aconteça de fato na origem dos dados. Do lado gerencial, o painel consolidado com exportação direta em XLSX fecha o ciclo, eliminando o retrabalho de redigitação e entregando à gestão uma base de dados confiável para a tomada de decisão sobre o rebanho.

## 7.2. Pontos fortes da solução

&ensp; Um dos principais pontos fortes da PecSync é a centralização de todo o fluxo operacional em uma única plataforma web. Antes da solução, as informações percorriam um caminho longo e fragmentado: o capataz anotava em papel, a boleta era transportada fisicamente até o escritório e os dados eram redigitados manualmente em planilhas, com alto risco de perda e erro a cada etapa. Com a PecSync, esse caminho é substituído por um fluxo digital contínuo, no qual o registro nasce no campo e chega ao painel gerencial sem nenhuma transcrição intermediária, tornando a informação rastreável de ponta a ponta.

&ensp; Esse fluxo só é possível graças ao funcionamento offline com sincronização via PWA, que representa o diferencial técnico central da solução. Como os retiros da BrPec podem estar a até 70 km da sede com conectividade limitada, a aplicação foi construída para operar sem internet e sincronizar os dados assim que a rede for restabelecida. O mecanismo garante que nenhum registro seja duplicado ou perdido nesse processo, resolvendo diretamente o problema de isolamento geográfico que tornava o modelo de boletas inevitável.

&ensp; Para que esse fluxo funcione na prática, a interface foi desenvolvida com atenção ao perfil real dos usuários de campo. O capataz, que representa o ponto mais crítico de entrada de dados no sistema, acessa a aplicação sem senha, navega por botões de grande área de toque, seleciona informações em listas suspensas e registra uma ocorrência em poucos passos. Essa escolha de design reduz a barreira de adoção para usuários com baixo letramento digital e garante que a digitalização aconteça de fato na origem, e não apenas no escritório.

&ensp; Do outro lado do fluxo, supervisores e gerentes se beneficiam de painéis consolidados e da exportação direta de relatórios em formato XLSX, sem qualquer redigitação. Essa funcionalidade substitui o processo que representava o maior gargalo administrativo da BrPec e entrega à gestão uma base de dados confiável para apoiar decisões sobre o rebanho. Por fim, o banco de dados foi modelado de forma modular e escalável, o que posiciona a solução para absorver a expansão planejada do rebanho e uma eventual extensão para a área agrícola da empresa sem necessidade de reestruturação.

## 7.3. Melhorias implementadas 

&ensp; Ao longo da Sprint 5, as melhorias identificadas e incorporadas organizaram-se em quatro frentes principais: interface geral, registros zootécnicos, painel administrativo e segurança.

&ensp; Na interface geral, os ajustes reduziram a fricção de acesso e navegação para todos os perfis. A remoção de etapas desnecessárias no login, a adição de sinalizações visuais nos campos obrigatórios e pequenas correções de convenção, como a logo clicável e o ícone de visualização de senha,tornaram a experiência mais alinhada ao comportamento esperado pelos usuários, especialmente em dispositivos móveis.

&ensp; Nos registros zootécnicos, as correções endereçaram inconsistências entre a interface e o banco de dados e padronizaram o vocabulário da aplicação ao utilizado pela equipe de campo da BrPec. A conversão do campo de motivo de morte para checklist e a reorganização da navegação do capataz foram os ajustes de maior impacto direto na qualidade dos dados registrados.

&ensp; No painel administrativo, as melhorias concentraram-se na usabilidade das interfaces de supervisor e gerente. A ampliação dos filtros de exportação e a adição de atalhos de período reduziram o tempo necessário para gerar os relatórios mais frequentes, enquanto a paginação do histórico de registros melhorou o desempenho da listagem em dispositivos móveis.

&ensp; Por fim, a implementação da autenticação baseada em JWT encerrou a única pendência técnica remanescente da versão anterior, completando a camada de segurança da aplicação e garantindo que apenas perfis autorizados acessem as operações específicas da API.

## 7.4. Trabalhos futuros

&ensp; Pensando em um cenário de produção real na BrPec, cinco frentes técnicas se destacam como evoluções naturais da solução: segurança, desempenho, atualização de dependências, cobertura de testes e expansão funcional para a área agrícola. A primeira diz respeito à segurança: embora a autenticação com JWT tenha sido implementada na Sprint 5, evoluções como refresh tokens, controle de sessões simultâneas e revogação de tokens seriam recomendáveis em um ambiente de produção, tornando o acesso à plataforma ainda mais seguro especialmente para supervisores e gerentes, que lidam com dados sensíveis do rebanho e relatórios estratégicos.

&ensp; A segunda frente envolve otimização de desempenho. Com a expansão planejada do rebanho e o crescimento do volume de registros ao longo do tempo, consultas que hoje respondem rapidamente podem se tornar gargalos. A revisão das queries mais frequentes, a adoção de paginação server-side nas listagens e estratégias de cache para os dados consolidados do dashboard garantiriam que a aplicação mantenha o desempenho mesmo com o crescimento da operação.

&ensp; A terceira frente trata da atualização contínua de dependências e refatoração do código. À medida que a aplicação evolui, manter as bibliotecas e frameworks, Node.js, Fastify, PostgreSQL e as dependências do frontend, atualizados é essencial para preservar a segurança e aproveitar melhorias de desempenho introduzidas pelas novas versões. O estabelecimento de um ciclo regular de revisão de dependências, priorizando correções de vulnerabilidades e refatorações pontuais, manteria o código alinhado às boas práticas da engenharia de software ao longo do tempo.

&ensp; As duas outras frentes de evolução dizem respeito à cobertura de testes e à expansão funcional da plataforma. Em relação aos testes, embora a suíte atual cubra os principais fluxos do backend, seria recomendável ampliar a cobertura para incluir testes end-to-end que simulem o fluxo completo do usuário, desde o registro offline pelo capataz até a visualização consolidada no painel gerencial, garantindo maior confiabilidade em cenários de uso real e facilitando a detecção de regressões à medida que a aplicação evolui.

&ensp; Por fim, a arquitetura modular do banco de dados e dos componentes de frontend foi desenvolvida de forma genérica, o que abre caminho natural para a extensão da PecSync à área agrícola da BrPec. Operações como gestão de tratores, controle de plantações e registro de insumos poderiam ser incorporadas à plataforma aproveitando a infraestrutura já construída, transformando a PecSync em uma solução de gestão integrada para toda a operação da fazenda, e não apenas para o setor pecuário.

## 7.5. Considerações finais

&ensp; A PecSync entregou uma solução digital integrada para a BrPec, conectando o registro de informações em campo à análise gerencial em um único fluxo rastreável. Ao longo das sprints, os requisitos definidos em conjunto com a empresa foram implementados e refinados, resultando em uma plataforma estável, segura e alinhada às necessidades operacionais da organização.

&ensp; A solução proposta contribui diretamente para a redução do retrabalho causado pelo uso de boletas físicas, aumentando a confiabilidade dos dados, a rastreabilidade das informações e a agilidade na tomada de decisões. Além disso, o suporte ao funcionamento offline garante a continuidade das operações mesmo em ambientes com limitações de conectividade, característica essencial para a realidade dos retiros da BrPec.

&ensp; Embora os objetivos principais do projeto tenham sido alcançados, foram identificadas oportunidades de evolução que podem ampliar ainda mais o valor gerado pela plataforma. Entre elas, destacam-se a expansão para novos processos do agronegócio, a incorporação de recursos avançados de Business Intelligence e a integração com outras ferramentas corporativas. Dessa forma, a PecSync estabelece uma base tecnológica sólida para apoiar o crescimento da BrPec e sua evolução em direção à Pecuária 4.0.

# <a name="c8"></a>8. Referências 

1. <a id="ref1"></a>AGÊNCIA BRASILEIRA DE DESENVOLVIMENTO INDUSTRIAL (ABDI). Agro 4.0: tecnologias apoiadas pela ABDI são apresentadas na AgroBrasília. Disponível em: https://www.abdi.com.br/agro-4-0-tecnologias-apoiadas-pela-abdi-sao-apresentadas-na-agrobrasilia/. Acesso em: 24 abr. 2026.

2. <a id="ref2"></a>ABIEC. Perfil da Pecuária no Brasil: Relatório Anual 2025. São Paulo: Associação Brasileira das Indústrias Exportadoras de Carnes, 2025.

3. <a id="ref3"></a>AEGRO. Preço de fertilizantes: impactos e gestão no agronegócio. Disponível em: https://aegro.com.br/tags/preco-de-fertilizantes/. Acesso em: 27 abr. 2026.

4. <a id="ref4"></a>ALURA. Guia prático de proto-personas e personas. [S. l.], 2021. Disponível em: https://www.alura.com.br/artigos/guia-pratico-de-proto-personas-e-personas. Acesso em: 26 abr. 2026.

5. <a id="ref5"></a>BATALHA, M. O. (org.). Gestão Agroindustrial. 3. ed. São Paulo: Atlas, 2007.

6. <a id="ref6"></a>BRPEC AGROPECUÁRIA S.A. TAPI - documento interno de levantamento de dados operacionais. [S. l.], 2026.

7. <a id="ref7"></a>CARRETERO, S.; VUORIKARI, R.; PUNIE, Y. DigComp 2.1: The Digital Competence Framework for Citizens with eight proficiency levels and examples of use. Luxemburgo: Publications Office of the European Union, 2017. Disponível em: https://publications.jrc.ec.europa.eu/repository/handle/JRC106216. Acesso em: 24 maio 2026.

8. <a id="ref8"></a>CEPEA. Indicadores de Preços: Bezerro e Boi Gordo. Piracicaba: ESALQ/USP, 2025. Disponível em: https://www.cepea.esalq.usp.br. Acesso em: 29 abr. 2026.

9. <a id="ref9"></a>CHRISTENSEN, Clayton M. et al. Competing Against Luck: The Story of Innovation and Customer Choice. New York: Harper Business, 2016.

10. <a id="ref10"></a>CONFEDERAÇÃO DA AGRICULTURA E PECUÁRIA DO BRASIL (CNA). CNA prevê crescimento do PIB do agronegócio em 2025, mas cenários externo e interno são desafiadores para o setor. Disponível em: https://www.cnabrasil.org.br/noticias/cna-preve-crescimento-do-pib-do-agronegocio-em-2025-mas-cenarios-externo-e-interno-sao-desafiadores-para-o-setor. Acesso em: 27 abr. 2026.

11. <a id="ref11"></a>CONFEDERAÇÃO DA AGRICULTURA E PECUÁRIA DO BRASIL (CNA). Plano Agrícola e Pecuário 2025/2026. Disponível em: https://www.cnabrasil.org.br/publicacoes/plano-agricola-e-pecuario-2025-2026. Acesso em: 27 abr. 2026.

12. <a id="ref12"></a>EMBRAPA. Pecuária de Corte: Desafios Tecnológicos e Econômicos. Brasília, DF: Empresa Brasileira de Pesquisa Agropecuária, 2024.

13. <a id="ref13"></a>GFI. Proteínas Alternativas e o Futuro do Agro. São Paulo: The Good Food Institute Brasil, 2024. Disponível em: https://gfi.org.br. Acesso em: 29 abr. 2026.

14. <a id="ref14"></a>GIBBONS, Sarah. Empathy Mapping: The First Step in Design Thinking. [S. l.]: Nielsen Norman Group, 2018. Disponível em: https://www.nngroup.com/articles/empathy-mapping/. Acesso em: 26 abr. 2026.

15. <a id="ref15"></a>HELMS, Marilyn M.; NIXON, Judy. Exploring the SWOT analysis - where are we now? A review of academic research from the last decade. Journal of Strategy and Management, [S. l.], p. 215-251, 2010. Disponível em: https://www.emerald.com/insight/content/doi/10.1108/17554251011064837/full/html. Acesso em: 24 abr. 2026.

16. <a id="ref16"></a>HUBSPOT. O guia para criação de personas. [S. l.]: HubSpot, [2015]. Disponível em: https://cdn2.hubspot.net/hubfs/355484/Ebooks%20MKTC/O%20Guia%20para%20cria%C3%A7%C3%A3o%20de%20Personas.pdf. Acesso em: 26 abr. 2026.

17. <a id="ref17"></a>IBGE. Pesquisa Trimestral do Abate de Animais. Rio de Janeiro: Instituto Brasileiro de Geografia e Estatística, 2025. Disponível em: https://www.ibge.gov.br. Acesso em: 29 abr. 2026.

18. <a id="ref18"></a>MAPA. Plano de Desenvolvimento da Agropecuária 2024-2027. Brasília, DF: Ministério da Agricultura e Pecuária, 2024.

19. <a id="ref19"></a>MISKALO, Inês. A importância da alfabetização. Fundação Roberto Marinho, 7 jun. 2019. Disponível em: https://www.frm.org.br/conteudo/educacao-basica/noticia/alfabetizacao-por-ines-miskalo. Acesso em: 28 abr. 2026.

20. <a id="ref20"></a>O PRESENTE RURAL. Consumo global de proteína animal deve crescer 14% até 2033. Disponível em: https://opresenterural.com.br/consumo-global-de-proteina-animal-deve-crescer-14-ate-2033/. Acesso em: 27 abr. 2026.

21. <a id="ref21"></a>OSTERWALDER, Alexander; PIGNEUR, Yves; BERNARDA, Greg; SMITH, Alan. Value Proposition Design: How to Create Products and Services Customers Want. Hoboken: Wiley, 2014.

22. <a id="ref22"></a>PORTER, Michael E. Estratégia Competitiva: Técnicas para Análise de Indústrias e da Concorrência. 18. ed. Rio de Janeiro: Campus, 1999.

23. <a id="ref23"></a>FOWLER, Martin. Patterns of Enterprise Application Architecture. Boston: Addison-Wesley, 2002.

24. <a id="ref24"></a>IEEE COMPUTER SOCIETY. SWEBOK: Guide to the Software Engineering Body of Knowledge. Version 3.0. Los Alamitos: IEEE Computer Society, 2014. Disponível em: https://www.computer.org/education/bodies-of-knowledge/software-engineering. Acesso em: 28 maio 2026.

25. <a id="ref25"></a>COOPER, Alan; REIMANN, Robert; CRONIN, David; NOESSEL, Christopher. About Face: The Essentials of Interaction Design. 4. ed. Indianapolis: Wiley, 2014.

26. <a id="ref26"></a>WAZLAWICK, Raul Sidnei. Análise e Design Orientados a Objetos para Sistemas de Informação. 3. ed. Rio de Janeiro: Elsevier, 2015.

27. <a id="ref27"></a>IBGE. Pesquisa da Pecuária Municipal 2024. Rio de Janeiro: Instituto Brasileiro de Geografia e Estatística, 2025. Disponível em: https://www.ibge.gov.br/estatisticas/economicas/agricultura-e-pecuaria/9107-producao-da-pecuaria-municipal.html. Acesso em: 11 jun. 2026.

28. <a id="ref28"></a>GAZETA DO POVO. Rebanho bovino do Brasil supera população em 12% em 2024. Curitiba, 17 out. 2025. Disponível em: https://www.gazetadopovo.com.br/brasil/brasil-tem-mais-bois-que-gente-rebanho-bovino-supera-populacao/. Acesso em: 11 jun. 2026.

29. <a id="ref29"></a>CONFEDERAÇÃO DA AGRICULTURA E PECUÁRIA DO BRASIL (CNA). Os ganhos para a pecuária brasileira com os avanços em rastreabilidade individual. Brasília, 2024. Disponível em: https://cnabrasil.org.br/publicacoes/assunto-os-ganhos-para-a-pecuaria-brasileira-com-os-avancos-em-rastreabilidade-individual. Acesso em: 11 jun. 2026.

30. <a id="ref30"></a>BRASIL. Ministério da Agricultura e Pecuária. Ministro Fávaro lança Plano Nacional de Identificação Individual de Bovinos e Búfalos. Brasília, 17 dez. 2024. Disponível em: https://www.gov.br/agricultura/pt-br/assuntos/noticias/ministro-favaro-lanca-plano-nacional-de-identificacao-individual-de-bovinos-e-bufalos. Acesso em: 11 jun. 2026.

31. <a id="ref31"></a>MASSRUHÁ, Silvia Maria Fonseca Silveira; LEITE, Marco Antônio de Araújo. Agro 4.0: rumo à agricultura digital. In: JC NA ESCOLA — Ciência, Tecnologia e Sociedade. São Paulo: Centro Paula Souza, 2017. Disponível em: https://www.embrapa.br/busca-de-publicacoes/-/publicacao/1073150/agro-40---rumo-a-agricultura-digital. Acesso em: 11 jun. 2026.

32. <a id="ref32"></a>SAKUDA, Luiz Ojima; FAVARIN, Aurélio Martins; JÁBALI, Pedro Prudente Corrêa (orgs.). Radar Agtech Brasil 2024: mapeamento de startups, ambientes de inovação e investidores do ecossistema agro brasileiro. Brasília e São Paulo: Embrapa, SP Ventures e Homo Ludens, 2025. Disponível em: https://radaragtech.com.br. Acesso em: 11 jun. 2026.

33. <a id="ref33"></a>EMBRAPA; SEBRAE; INPE. Pesquisa Agricultura Digital no Brasil. Brasília: Empresa Brasileira de Pesquisa Agropecuária, 2020. Disponível em: https://www.embrapa.br/en/busca-de-noticias/-/noticia/54770717/pesquisa-mostra-o-retrato-da-agricultura-digital-brasileira. Acesso em: 11 jun. 2026.

34. <a id="ref34"></a>CONSELHO FEDERAL DE MEDICINA VETERINÁRIA (CFMV). Mercado e exportação de carne bovina. Brasília, 2025. Disponível em: https://revista.cfmv.gov.br/mercado-e-exportacao-de-carne-bovina/. Acesso em: 11 jun. 2026.

35. <a id="ref35"></a>IBGE. 2024 registra recorde no abate de bovinos, frangos e suínos. Agência de Notícias IBGE, Rio de Janeiro, 2025. Disponível em: https://agenciadenoticias.ibge.gov.br/agencia-sala-de-imprensa/2013-agencia-de-noticias/releases/42898-2024-registra-recorde-no-abate-de-bovinos-frangos-e-suinos. Acesso em: 11 jun. 2026.

36. <a id="ref36"></a>CONFEDERAÇÃO DA AGRICULTURA E PECUÁRIA DO BRASIL (CNA). PIB do agronegócio registra crescimento de 6,49% no primeiro trimestre de 2025. Brasília, 2025. Disponível em: https://cnabrasil.org.br/publicacoes/pib-do-agronegocio-registra-crescimento-de-6-49-no-primeiro-trimestre-de-2025. Acesso em: 11 jun. 2026.

37. <a id="ref37"></a>MELHOR INVESTIMENTO. Agtech: como as startups estão modernizando o agronegócio. 2025. Disponível em: https://melhorinvestimento.net/empreendedorismo/agtech-como-as-startups-estao-modernizando-o-agronegocio. Acesso em: 11 jun. 2026.

38. <a id="ref38"></a>MYFARM. Produtor rural brasileiro. 2024. Disponível em: https://www.myfarm.com.br/produtor-rural-brasileiro/. Acesso em: 11 jun. 2026.

39. <a id="ref39"></a>COMPRERURAL. Febrac apoia avanço da rastreabilidade bovina e destaca exigências do mercado internacional. 23 mar. 2026. Disponível em: https://www.comprerural.com/febrac-apoia-avanco-da-rastreabilidade-bovina-e-destaca-exigencias-do-mercado-internacional. Acesso em: 11 jun. 2026.

40. <a id="ref40"></a>IBGE. Censo Agropecuário 2017: resultados definitivos. Rio de Janeiro: Instituto Brasileiro de Geografia e Estatística, 2019. Disponível em: https://censoagro2017.ibge.gov.br. Acesso em: 11 jun. 2026.

41. <a id="ref41"></a>SAE BRASIL; KPMG. Caminhos da Tecnologia no Agronegócio. São Paulo: KPMG, 2024. Disponível em: https://kpmg.com/br/pt/home/insights/2024/04/pesquisa-aborda-tecnologia-agronegocio.html. Acesso em: 11 jun. 2026.

42. <a id="ref42"></a>AGFEED. A veterana JetBov entra na era da IA para acompanhar a aceleração da pecuária digital. 2025. Disponível em: https://agfeed.com.br/agtech/a-veterana-jetbov-entra-na-era-da-ia-para-acompanhar-a-aceleracao-da-pecuaria-digital/. Acesso em: 11 jun. 2026.

43. <a id="ref43"></a>FARMIN. Software para Gestão Pecuária. Dois Vizinhos, PR: Farmin, 2024. Disponível em: https://www.farmin.com.br. Acesso em: 11 jun. 2026.

44. <a id="ref44"></a>EMPRESA BRASILEIRA DE PESQUISA AGROPECUÁRIA. Agricultura digital no Brasil: tendências, desafios e oportunidades: resultados de pesquisa online. Campinas: Embrapa, 2020. 44 p. Disponível em: https://www.alice.cnptia.embrapa.br/alice/handle/doc/1127064. Acesso em: 11 jun. 2026.

45. <a id="ref45"></a>AGROBRASÍLIA. AgroBrasília 2025 chega ao seu fim com R$ 5,1 bilhões em negócios gerados e 188 mil visitantes. Brasília, 24 maio 2025. Disponível em: https://agrobrasilia.com.br/noticia/agrobrasilia-2025-chega-ao-seu-fim-com-r51-bilhoes-em-negocios-gerados-e-188-mil-visitantes/. Acesso em: 11 jun. 2026.





# <a name="c9"></a>Anexos


&ensp; A tabela a seguir reúne todos os anexos presentes neste documento, com seus respectivos números e títulos, para facilitar a localização dos elementos visuais e analíticos ao longo do texto.

<div align="center">
  <sup>Índice de Figuras e Quadros</sup>
</div>

| Tipo | Número | Título |
|---|---|---|
| Figura | 1 | 5 Forças de Porter |
| Figura | 2 | Matriz SWOT |
| Figura | 3 | Canvas proposta de valor |
| Figura | 4 | Matriz de Risco |
| Figura | 5 | Template da persona José Silva |
| Figura | 6 | Mapa de empatia de José Silva |
| Figura | 7 | Template da persona Maurício Gomes |
| Figura | 8 | Mapa de empatia de Maurício Gomes |
| Figura | 9 | Template da persona Rafael Lopes |
| Figura | 10 | Mapa de empatia de Rafael Lopes |
| Figura | 11 | Template da persona Antônio Oliveira |
| Figura | 12 | Mapa de empatia de Antônio Oliveira |
| Figura | 13 | Organização do Fluxo Arquitetural da PecSync |
| Figura | 14 | Diagrama UML de casos de uso do sistema PecSync |
| Figura | 15 | Diagrama de classes do domínio |
| Figura | 16 | Diagrama de Classes Arquitetural |
| Figura | 17 | Diagrama de Sequência 01 sobre registro zootécnico |
| Figura | 18 | Diagrama de Sequência 02 sobre consulta e exportação de dados |
| Figura | 19 | Diagrama de Sequência 03 sobre Abertura de Chamado |
| Figura | 20 | Wireframe da interface de acesso mobile |
| Figura | 21 | Wireframe do fluxo central do capataz em interface mobile |
| Figura | 22 | Wireframe do registro zootécnico em interface mobile |
| Figura | 23 | Wireframe da interface do Time de Infraestrutura em interface mobile |
| Figura | 24 | Wireframe da interface de acesso desktop |
| Figura | 25 | Wireframe do fluxo operacional em interface desktop |
| Figura | 26 | Wireframe do fluxo de dados em interface desktop |
| Figura | 27 | Paleta de cores primárias da PecSync |
| Figura | 28 | Paleta de cores de texto da PecSync |
| Figura | 29 | Paleta de cores de superfície da PecSync |
| Figura | 30 | Paleta de cores de status da PecSync |
| Figura | 31 | Resumo da paleta de cores da PecSync |
| Figura | 32 | Estrutura da tipografia da PecSync |
| Figura | 33 | Hierarquia de títulos da PecSync |
| Figura | 34 | Textos da interface |
| Figura | 35 | Tipografia funcional |
| Figura | 36 | Ícones de navegação |
| Figura | 37 | Ícones de navegação |
| Figura | 38 | Ícones de ações |
| Figura | 39 | Ícones de manejo |
| Figura | 40 | Ícones de especificação |
| Figura | 41 | Ícones de representação |
| Figura | 42 | Imagem de retiro |
| Figura | 43 | Imagem de comprovação de tarefa |
| Figura | 44 | Imagem da tela de acesso e tela de login |
| Figura | 45 | Imagem das telas principais |
| Figura | 46 | Imagem das telas de escopo da tarefa e evidência da tarefa |
| Figura | 47 | Imagem de registro de transferência, nascimento e morte |
| Figura | 48 | Imagem de registro de evolução, dados de chamado e edição de registros |
| Figura | 49 | Imagem de seleção de acesso e tela de login |
| Figura | 50 | Imagem das telas principais |
| Figura | 51 | Imagem das telas principais |
| Figura | 52 | Imagem da tela de seleção de acesso |
| Figura | 53 | Imagem da tela de login |
| Figura | 54 | Imagem da tela de dashboard |
| Figura | 55 | Imagem da tela de designar tarefas |
| Figura | 56 | Imagem da tela de escopo da tarefa |
| Figura | 57 | Imagem da tela de histórico de registros |
| Figura | 58 | Imagem da tela de designar chamados |
| Figura | 59 | Imagem da tela de escopo do chamado |
| Figura | 60 | Imagem da tela de relatórios de rebanho |
| Figura | 61 | Imagem da tela de dashboard |
| Figura | 62 | Imagem da tela de relatórios de rebanho |
| Figura | 63 | Modelo Entidade-Relacionamento Conceitual |
| Figura | 64 | Diagrama de Entidade e Relacionamento |
| Figura | 65 | Modelo relacional do banco de dados da PecSync |
| Figura | 66 | Dados utilizados na consulta do banco de dados |
| Figura | 67 | Imagem da primeira consulta SQL |
| Figura | 68 | Dados utilizados na consulta do banco de dados |
| Figura | 69 | Imagem do resultado após consulta SQL |
| Figura | 70 | Dados utilizados na consulta do banco de dados |
| Figura | 71 | Imagem do resultado após consulta SQL |
| Figura | 72 | Dados utilizados na consulta do banco de dados |
| Figura | 73 | Imagem do resultado após consulta SQL |
| Figura | 74 | Dados utilizados na consulta do banco de dados |
| Figura | 75 | Imagem do resultado após consulta SQL |
| Figura | 76 | Documentação do sistema PecSync pelo Swagger |
| Figura | 77 | Suíte de testes bem-sucedida |
| Figura | 78 | Fluxo offline-first do PWA do capataz |
| Figura | 79 | CT-UNI02 executado na ferramenta Postman |
| Figura | 80 | CT-UNI04 executado na ferramenta Postman |
| Figura | 81 | CT-UNI03 executado na ferramenta Postman |
| Figura | 82 | CT-UNI07 executado na ferramenta Postman |
| Figura | 83 | CT-UNI20 executado na ferramenta Postman |
| Figura | 84 | Print do output de execução do Jest no terminal |
| Figura | 85 | Print do relatório de cobertura no terminal |
| Figura | 86 | Gráfico de taxa de sucesso por tarefa |
| Figura | 87 | Mapa de calor sobre as heurísticas de Nielsen violadas por tarefa |
| Figura | 88 | Gráfico de perguntas x score avaliadas no teste SUS |
| Figura | 89 | Gráfico de participantes x scores no teste SUS |
| Figura | 90 | Imagem do Business Model Canvas |
| Quadro | 1 | Primeira User Story |
| Quadro | 2 | INVEST — Primeira User Story |
| Quadro | 3 | Segunda User Story |
| Quadro | 4 | INVEST — Segunda User Story |
| Quadro | 5 | Terceira User Story |
| Quadro | 6 | INVEST — Terceira User Story |
| Quadro | 7 | Quarta User Story |
| Quadro | 8 | INVEST — Quarta User Story |
| Quadro | 9 | Quinta User Story |
| Quadro | 10 | INVEST — Quinta User Story |
| Quadro | 11 | Sexta User Story |
| Quadro | 12 | Sétima User Story |
| Quadro | 13 | Oitava User Story |
| Quadro | 14 | Nona User Story |
| Quadro | 15 | Décima User Story |
| Quadro | 16 | Décima Primeira User Story |
| Quadro | 17 | Décima Segunda User Story |
| Quadro | 18 | Décima Terceira User Story |
| Quadro | 19 | Décima Quarta User Story |
| Quadro | 20 | Requisitos Funcionais |
| Quadro | 21 | Regras de Negócio |
| Quadro | 22 | Requisitos Não Funcionais |
| Quadro | 23 | Manifestação dos RNFs críticos nas visões do RM-ODP |
| Quadro | 24 | Matriz RF → RN → Endpoint |
| Quadro | 25 | Síntese das responsabilidades das camadas da arquitetura da PecSync |
| Quadro | 26 | Rastreabilidade entre decisões arquiteturais e RNFs da PecSync |
| Quadro | 27 | Relação entre atributos da ISO/IEC 25010 e decisões arquiteturais da PecSync |
| Quadro | 28 | Elementos do minimundo do sistema PecSync |
| Quadro | 29 | Rastreabilidade entre módulos arquiteturais, RFs, RNs e RNFs |
| Quadro | 30 | Tabela de rastreabilidade RF → RNF → Diagrama |
| Quadro | 31 | Quadro dos princípios SOLID descritos |
| Quadro | 32 | Quadro dos princípios SOLID relacionados com o Repository Pattern |
| Quadro | 33 | Quadro dos princípios SOLID relacionados com o Singleton Pattern |
| Quadro | 34 | Quadro dos princípios SOLID relacionados com o Service Layer |
| Quadro | 35 | Resumo dos padrões de projeto utilizados no backend |
| Quadro | 36 | Tabela de rastreabilidade — Requisitos Funcionais × Tabelas da DER |
| Quadro | 37 | Tabela das palavras reservadas e recursos SQL utilizados |
| Quadro | 38 | Tabela das principais entidades e suas finalidades |
| Quadro | 39 | Tabela de recursos avançados utilizados |
| Quadro | 40 | Conectivos lógicos aplicados ao SQL |
| Quadro | 41 | Lógica proposicional da consulta SQL de filtragem de chamados ativos pelo supervisor |
| Quadro | 42 | Lógica proposicional da consulta SQL de exclusão de registro por prazo de competência pelo capataz |
| Quadro | 43 | Lógica proposicional da consulta SQL de modificação de chamados de infraestrutura pelo supervisor |
| Quadro | 44 | Lógica proposicional da consulta SQL de auditoria de tarefas por similaridade e negação de conclusão |
| Quadro | 45 | Matriz de rastreabilidade |
| Quadro | 46 | Endpoints implementados na primeira versão da aplicação |

<div align="center">
  <sup>Fonte: Próprios autores (2026).</sup>
</div>
