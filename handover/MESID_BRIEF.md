# MESID: original brief (verbatim)

PROJECT: MALAYSIA ECONOMIC & STRATEGIC INTELLIGENCE DASHBOARD (MESID)
1. PROJECT OVERVIEW
Build a modern, integrated economic and strategic intelligence dashboard focused on Malaysia.
The platform should function as a centralised analytical monitoring system that tracks Malaysia's economic performance, trade relationships, social development, fiscal position, industrial transformation, and long-term economic direction.
The objective is not simply to present economic statistics. It is to transform reliable economic and social data into meaningful insights that help users understand Malaysia's current position, identify emerging trends, compare different economic perspectives, and evaluate potential future scenarios.
The platform should combine:

* Official economic statistics.
* International economic indicators.
* Trade and investment intelligence.
* Government policies and strategic frameworks.
* Independent economic research and analysis.
* Forward-looking economic projections.

The design and analytical experience should take inspiration from Bloomberg Terminal, Financial Times, Our World in Data, and leading economic research institutions.
It must be modern, clean, professional, information-dense, and easy to navigate.
Target audience:

* Economic and political researchers.
* Policy analysts.
* Corporate strategists.
* Investors and business professionals.
* Government and institutional stakeholders.
* Individuals interested in Malaysia's economic development.

2. DATA SOURCES AND RELIABILITY
Integrate data from credible, authoritative, and verifiable institutions.
Prioritise the following sources:
Malaysian government institutions

1. Department of Statistics Malaysia (DOSM) – GDP, inflation, labour market, household income, poverty, population, trade and industrial production.
2. Bank Negara Malaysia (BNM) – Monetary policy, OPR, exchange rates, financial stability, reserves and economic outlook.
3. Ministry of Finance Malaysia (MOF) – Federal budget, government revenue, expenditure, fiscal deficit and public debt.
4. Ministry of Investment, Trade and Industry (MITI) – Trade policy, FDI, industrial policy and international economic agreements.
5. Malaysia External Trade Development Corporation (MATRADE) – Export and import statistics, trade performance and market access.
6. Malaysian Investment Development Authority (MIDA) – Investment approvals, industrial development and sectoral investment.
7. Economic Planning Unit (EPU) – National development plans and strategic policy frameworks.

International institutions

1. World Bank.
2. International Monetary Fund (IMF).
3. United Nations (UN).
4. UNDP – Human Development Index and development indicators.
5. UNCTAD – International trade and investment.
6. OECD – Economic indicators and policy analysis.
7. Asian Development Bank (ADB).
8. International Labour Organization (ILO).
9. World Trade Organization (WTO).
10. ASEAN Secretariat.

Data integrity requirements

* Display the original source for every dataset.
* Include the latest available reporting period.
* Display the last updated date.
* Distinguish between actual, estimated and projected figures.
* Clearly distinguish nominal GDP from real GDP.
* Clearly distinguish year-on-year, quarter-on-quarter and annual growth.
* Never fabricate missing statistics.
* Do not use simulated figures as actual economic data.
* If an API is unavailable, use official downloadable datasets or documented manual updates.
* Provide a direct link to the original source.
* Include a methodology and data limitations section.

Build a data ingestion architecture that allows APIs, CSV files, Excel datasets and manually verified publications to be integrated.
3. MAIN DASHBOARD: MALAYSIA AT A GLANCE
Create the main landing dashboard showing Malaysia's economic condition through important numerical indicators.
Use interactive KPI cards with percentage changes, historical comparisons, trend indicators and small sparkline charts.
Core economic indicators
Display:

* Real GDP growth (%).
* Nominal GDP (RM).
* GDP per capita (RM and USD).
* Inflation rate (CPI).
* Unemployment rate.
* Labour force participation rate.
* Bank Negara Malaysia OPR.
* MYR/USD exchange rate.
* Current account balance.
* Foreign exchange reserves.
* Federal government debt (% of GDP).
* Fiscal deficit (% of GDP).
* Gross national income per capita.

Each KPI should contain:

1. Current figure.
2. Previous period figure.
3. Percentage or absolute change.
4. Historical trend.
5. Source.
6. Reporting period.

Economic health overview
Create a visual economic health section using:

* GDP growth trend.
* Inflation trajectory.
* Labour market conditions.
* Currency performance.
* Fiscal position.
* Investment momentum.

Include a concise automatically generated analytical summary explaining the overall economic condition.
Example:
"Malaysia's economic growth remains supported by domestic consumption and investment. However, external trade exposure, currency volatility and fiscal consolidation remain important factors to monitor."
This summary must be generated from actual available data, not generic AI commentary.
4. ECONOMIC PERFORMANCE AND MACROECONOMIC ANALYSIS
Create a dedicated section for deeper economic analysis.
A. GDP and economic growth
Track:

* Quarterly and annual GDP.
* Real versus nominal GDP.
* GDP per capita.
* Sectoral contribution to GDP.
* Household consumption.
* Government consumption.
* Gross fixed capital formation.
* Net exports.

Break GDP into:

* Services.
* Manufacturing.
* Construction.
* Agriculture.
* Mining and quarrying.

Visualisations:

* Historical GDP growth line chart.
* Sectoral contribution stacked chart.
* GDP composition donut chart.
* Quarterly growth comparison.
* GDP per capita historical trajectory.

Allow users to select different timeframes and compare sectors.
B. International trade: exports and imports
Track:

* Total exports.
* Total imports.
* Trade balance.
* Total trade.
* Export growth.
* Import growth.
* Trade-to-GDP ratio.

Break down trade by:

* Major trading partners.
* ASEAN.
* China.
* United States.
* European Union.
* Japan.
* South Korea.
* India.
* Other major markets.

Break down commodities and products:

* Electrical and electronics (E&E).
* Petroleum products.
* LNG.
* Palm oil.
* Chemicals.
* Machinery.
* Manufactured goods.
* Agricultural commodities.

Visualisations:

* Export versus import comparison.
* Trade surplus/deficit trajectory.
* Top trading partners ranking.
* Export destination distribution.
* Import origin distribution.
* Product category contribution.

Include an interactive trade dependency analysis showing Malaysia's exposure to particular countries and industries.
C. Investment and industrial development
Monitor:

* Domestic direct investment (DDI).
* Foreign direct investment (FDI).
* Approved investments.
* Realised investments, where available.
* Manufacturing investment.
* Services investment.
* Investment by country of origin.
* Investment by industry.

Track strategic industries:

* Semiconductors.
* Electrical and electronics.
* Data centres.
* Renewable energy.
* Artificial intelligence.
* Digital economy.
* Aerospace.
* Medical devices.
* Advanced manufacturing.

Explain the distinction between approved investment commitments and realised investment.
D. Monetary and financial conditions
Monitor:

* OPR.
* Inflation.
* MYR/USD.
* MYR/SGD.
* MYR/CNY.
* Government bond yields.
* Foreign reserves.
* Private sector credit.
* Household debt.
* Banking sector indicators.

Include interactive charts showing relationships between inflation, interest rates, currency movements and economic growth.
Avoid implying causation based solely on correlation.
E. Government fiscal position
Monitor:

* Federal government revenue.
* Government expenditure.
* Fiscal deficit.
* Government debt.
* Debt servicing costs.
* Subsidy expenditure.
* Tax revenue.
* Corporate income tax.
* Individual income tax.
* SST collections.

Include a breakdown of government revenue and expenditure.
Show historical fiscal performance and comparisons against fiscal targets.
5. SOCIAL AND HUMAN DEVELOPMENT INDICATORS
Economic growth alone does not determine the well-being of a population.
Create a dedicated Social Development dashboard to measure whether economic growth translates into improved living standards.
Track the following:
Income and inequality

* Median household income.
* Mean household income.
* Household income growth.
* Gini coefficient.
* Poverty rate.
* Absolute poverty.
* Relative poverty, where available.
* Income distribution by household group.

Employment and wages

* Median monthly wages.
* Average wages.
* Youth unemployment.
* Graduate unemployment.
* Underemployment.
* Informal employment.
* Labour productivity.
* Employment by economic sector.

Cost of living

* Consumer Price Index.
* Food inflation.
* Housing costs.
* Transportation costs.
* Healthcare costs.
* Household expenditure.
* Housing affordability.
* Household debt-to-income indicators.

Human development

* Human Development Index (HDI).
* Life expectancy.
* Education attainment.
* School enrolment.
* Tertiary education participation.
* Internet access.
* Healthcare access.
* Gender development indicators.

Regional inequality
Compare:

* Kuala Lumpur.
* Selangor.
* Johor.
* Penang.
* Perak.
* Kelantan.
* Sabah.
* Sarawak.
* Other Malaysian states.

Include interactive geographical maps showing income, poverty, employment and development disparities.
Create an analytical section called:
"Growth vs. Living Standards"
This section should answer:

* Is GDP growth translating into higher household income?
* Are wages growing faster than inflation?
* Is inequality improving or worsening?
* Which states are benefiting most from economic development?
* Are young graduates obtaining quality employment?
* Is housing becoming more affordable?

6. TRADE AGREEMENTS AND STRATEGIC FRAMEWORKS
Create a dedicated section called "Trade & Strategic Relations".
This section should provide an updated registry of Malaysia's current international trade agreements, economic partnerships and major strategic frameworks.
For each agreement, display:

1. Official name.
2. Participating countries or parties.
3. Year signed.
4. Effective date.
5. Current status.
6. Main objectives.
7. Important provisions.
8. Economic sectors affected.
9. Potential benefits to Malaysia.
10. Potential challenges or risks.
11. Official source and documentation.

Organise the agreements into categories:
Multilateral and regional trade agreements
Research and include:

* ASEAN Free Trade Area (AFTA).
* ASEAN Trade in Goods Agreement (ATIGA).
* Regional Comprehensive Economic Partnership (RCEP).
* Comprehensive and Progressive Agreement for Trans-Pacific Partnership (CPTPP).
* World Trade Organization (WTO) agreements.

Bilateral and other trade agreements
Research and verify:

* Malaysia-Japan Economic Partnership Agreement (MJEPA).
* Malaysia-Pakistan Closer Economic Partnership Agreement (MPCEPA).
* Malaysia-India Comprehensive Economic Cooperation Agreement (MICECA).
* Malaysia-Australia Free Trade Agreement (MAFTA).
* Malaysia-New Zealand Free Trade Agreement.
* Malaysia-Turkey Free Trade Agreement.
* Malaysia-Chile Free Trade Agreement.
* Malaysia-United Arab Emirates Comprehensive Economic Partnership Agreement (CEPA).
* Other active bilateral arrangements.

Do not automatically classify every agreement as currently active. Verify the legal status, implementation and relevant parties before listing.
National strategic and economic frameworks
Include:

* New Industrial Master Plan 2030 (NIMP 2030).
* National Energy Transition Roadmap (NETR).
* Ekonomi MADANI.
* 13th Malaysia Plan (RMK13).
* National Semiconductor Strategy (NSS).
* National AI Roadmap and relevant national AI strategies.
* Malaysia Digital Economy Blueprint.
* National Investment Aspirations (NIA).
* Other relevant national development frameworks.

For each framework, briefly explain:

* What it intends to achieve.
* Why it was introduced.
* Main targets.
* Implementation timeline.
* Responsible ministry or institution.
* Current implementation status.
* Economic implications.
* Key challenges.

Provide filters for category, country, sector and implementation status.
7. ECONOMIC OUTLOOK AND ANALYST PERSPECTIVES
Create a major analytical section titled:
"Malaysia: Where Are We Heading?"
This is one of the most important sections of the platform.
The purpose is to provide a balanced assessment of Malaysia's future economic direction through multiple schools of thought and independent analytical perspectives.
Do not rely exclusively on government forecasts or institutional optimism.
Include research, commentary, interviews, publications and policy analysis from credible economists, researchers and institutions.
Researchers and economists to monitor
Include, where relevant and supported by available publications:

* Jomo Kwame Sundaram – Structural transformation, inequality, industrial policy, development economics and Malaysia's long-term economic model.
* Apurva Sanghi – Malaysia's macroeconomic outlook, productivity, investment, fiscal reform and World Bank analysis.
* Yeah Kim Leng – Malaysian macroeconomic performance and economic policy.
* Lee Heng Guie – Economic outlook, fiscal conditions and business sentiment.
* Geoffrey Williams – Malaysian economic policy, fiscal reforms and structural challenges.
* Edmund Terence Gomez – Corporate governance, political economy, institutional reform and economic concentration.
* K. S. Jomo – Development economics and structural economic transformation.

Also monitor research and forecasts from:

* World Bank.
* IMF.
* Asian Development Bank.
* OECD.
* ISIS Malaysia.
* Khazanah Research Institute (KRI).
* Malaysian Institute of Economic Research (MIER).
* Institute of Strategic and International Studies (ISIS) Malaysia.
* Selected university research centres.
* Other credible independent researchers.

Important: Verify each researcher's current institutional affiliation and use their actual published work. Do not fabricate quotations, opinions or predictions.
Analytical perspective comparison
For every major economic issue, present multiple interpretations.
Example:
ISSUE: Malaysia's economic growth model.
Perspective A – Mainstream macroeconomic and institutional outlook:

* Emphasises macroeconomic stability.
* Encourages foreign investment.
* Supports productivity improvements.
* Highlights fiscal discipline and structural reforms.

Perspective B – Structuralist and development economics:

* Questions dependence on foreign investment and external demand.
* Examines domestic value creation.
* Focuses on industrial upgrading.
* Highlights wage stagnation and inequality.

Perspective C – Political economy:

* Examines institutional quality.
* Analyses market concentration and political-business relationships.
* Questions the effectiveness of policy implementation.
* Evaluates governance and distribution of economic benefits.

Perspective D – Business and competitiveness:

* Focuses on operating costs.
* Examines labour availability.
* Evaluates infrastructure, energy and regulatory competitiveness.
* Considers Malaysia's position in global supply chains.

For each perspective, explain:

1. Main argument.
2. Supporting evidence.
3. Underlying assumptions.
4. Potential weaknesses.
5. Policy implications.
6. Relevant researcher or institution.

Do not force analysts into ideological categories. Categorise their arguments according to their actual published work.
Forward-looking economic scenarios
Develop three potential scenarios:

1. BASELINE SCENARIO
Malaysia continues its current economic trajectory, with moderate growth, gradual structural reforms and continued foreign investment.
2. OPTIMISTIC SCENARIO
Successful industrial upgrading, stronger domestic investment, productivity improvements, higher wages, technological development and improved institutional efficiency.
3. DOWNSIDE SCENARIO
External economic shocks, geopolitical fragmentation, weak productivity growth, fiscal constraints, currency pressure and delayed structural reforms.

For each scenario, display:

* GDP growth assumptions.
* Inflation assumptions.
* Investment outlook.
* Employment implications.
* Trade implications.
* Fiscal implications.
* Household welfare implications.
* Key risks and opportunities.

Clearly label these as analytical scenarios, not official forecasts.
Allow users to compare the three scenarios interactively.
8. GEOPOLITICAL AND EXTERNAL RISK MONITORING
Malaysia's economy is heavily connected to the international economic system.
Create an external risk monitoring section covering:

* US-China strategic competition.
* Global trade tensions.
* Tariffs and protectionism.
* Semiconductor supply chains.
* ASEAN economic integration.
* Global oil prices.
* Energy security.
* Global interest rate movements.
* Geopolitical instability.
* Major international conflicts affecting trade and energy.
* Global shipping and logistics disruptions.

For each development, explain:

* What happened.
* Why it matters.
* Potential impact on Malaysia.
* Relevant economic sectors.
* Potential opportunities and vulnerabilities.

Include a live news and research feed from reputable sources.
Prioritise Reuters, Bloomberg, Financial Times, Nikkei Asia, official government releases and institutional research.
9. INTERACTIVE ANALYTICAL FEATURES
The website must not be a static collection of charts.
Implement:
Interactive data visualisation

* Line charts.
* Bar charts.
* Stacked area charts.
* Donut charts.
* Heatmaps.
* Geographic maps.
* Comparative tables.
* Historical time-series analysis.

Comparison tools
Allow users to:

* Compare Malaysia against ASEAN countries.
* Compare Malaysia against selected emerging economies.
* Compare indicators across different years.
* Compare economic sectors.
* Compare different analyst projections.

Suggested comparison countries:
Singapore, Indonesia, Thailand, Vietnam, Philippines, China, South Korea and India.
Custom analytical filters

* Year.
* Quarter.
* Economic indicator.
* Industry.
* State.
* Trading partner.
* Data source.

Download functionality
Allow users to export:

* Charts.
* Tables.
* CSV datasets.
* Analytical summaries.
* Research references.

10. WEBSITE DESIGN AND USER EXPERIENCE
Design direction:
A sophisticated economic intelligence platform with a clean editorial aesthetic.
Visual inspiration:

* Bloomberg Terminal (information density).
* Financial Times (editorial clarity).
* Our World in Data (data visualisation).
* World Bank Data (institutional presentation).

Visual identity
Use:

* Dark navy or charcoal as the primary colour.
* Off-white or light grey backgrounds.
* Muted blue as the main accent.
* Subtle green and red for positive and negative changes.
* Clean typography.
* Minimal decorative elements.
* Consistent spacing.
* Thin dividers and restrained borders.

Avoid:

* Excessive gradients.
* Oversized headings.
* Unnecessary animations.
* Excessive rounded cards.
* Generic AI-generated landing page aesthetics.
* Decorative graphics that do not provide analytical value.

Navigation structure
Create a persistent sidebar with:

1. Overview.
2. Macroeconomy.
3. International Trade.
4. Investment & Industry.
5. Monetary & Fiscal.
6. Social Development.
7. Trade Agreements.
8. National Strategies.
9. Economic Outlook.
10. Geopolitical Monitor.
11. Data Sources & Methodology.

Dashboard header
Include:

* Malaysia flag or subtle national identity.
* Current date and time.
* Latest data update.
* Global economic context.
* Search functionality.
* User-configurable watchlist.

Main layout
Use a responsive grid layout.
The landing page should contain:

* Economic KPI cards at the top.
* Main GDP growth chart.
* Trade performance chart.
* Inflation and unemployment indicators.
* Social development highlights.
* Economic outlook summary.
* Latest policy and geopolitical developments.

Keep the most important information visible without overwhelming the user.
11. TECHNICAL ARCHITECTURE
Build the application using a modern, maintainable architecture.
Suggested technology:

* Frontend: Next.js / React.
* Language: TypeScript.
* Styling: Tailwind CSS.
* Charts: Recharts or Apache ECharts.
* Maps: Mapbox or Leaflet.
* Database: PostgreSQL / Supabase.
* Data processing: Python where necessary.
* API integration: REST APIs and scheduled ingestion pipelines.

Backend requirements
Create:

* Centralised data repository.
* Data ingestion layer.
* Data validation and normalisation.
* Historical data storage.
* API endpoints.
* Scheduled refresh processes.
* Source attribution and metadata.
* Error handling and logging.

Do not expose API keys in frontend code.
Where data is not available through a public API, support structured CSV or Excel imports.
AI analytical layer
Integrate an AI analytical assistant that can answer questions using the dashboard's verified datasets and linked research materials.
Example questions:

* Why is Malaysia's GDP growing while household purchasing power remains under pressure?
* How dependent is Malaysia's export sector on China and the United States?
* Is Malaysia becoming more competitive in semiconductor manufacturing?
* How does Malaysia compare with Vietnam in attracting foreign investment?
* What are the main structural weaknesses of Malaysia's economy?
* What are the economic implications of the National Energy Transition Roadmap?

The assistant must:

* Cite the underlying data.
* Link to original research.
* Distinguish facts from interpretations.
* Present conflicting perspectives.
* State uncertainty and data limitations.
* Never invent economic statistics or researcher opinions.

12. FINAL QUALITY REQUIREMENTS
The finished product must be a functional analytical dashboard, not merely a visual mockup.
Prioritise the following:

1. Accuracy and credibility of data.
2. Clear presentation of economic indicators.
3. Functional interactive graphs.
4. Reliable source attribution.
5. Historical data comparison.
6. Balanced analytical perspectives.
7. Comprehensive trade agreement registry.
8. Useful economic projections.
9. Responsive and professional interface.
10. Maintainable data infrastructure.

Build the website with a working initial dataset, functional navigation, interactive charts and a clearly defined process for updating information.
If an API or dataset has not yet been connected, explicitly label the relevant section as awaiting integration. Never display invented figures as live or official data.
The final experience should resemble a professional economic intelligence and research platform used by corporate strategists, policy researchers and economic analysts.
