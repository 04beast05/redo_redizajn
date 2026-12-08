/* =========================================================
   AGENCY REDO – prijevod HR / EN
   - gumb "HR / EN" se sam doda u header svake stranice
   - glavni jezik je HRVATSKI, EN je na klik
   - odabrani jezik se pamti (localStorage)
   - tekstovi se prevode prema rječniku ispod (DICT)
     + prijevodima iz admin panela (tab "Prijevodi")
   Engleski je izvorni jezik stranice – rječnik je EN → HR.
   Ključevi se uspoređuju bez obzira na velika/mala slova.
   Za naslove u više redova ključ ima "\n" (isto kao u adminu).
   ========================================================= */
(function () {
  "use strict";

  const DICT = {
    /* ---------- naslovi kartica preglednika ---------- */
    "Home - Agency Redo": "Početna - Agency Redo",
    "About - Agency Redo": "O nama - Agency Redo",
    "Services - Agency Redo": "Usluge - Agency Redo",
    "Projects - Agency Redo": "Projekti - Agency Redo",
    "Contact - Agency Redo": "Kontakt - Agency Redo",

    "Agency Redo – marketing and multimedia agency from Osijek, Croatia": "Agency Redo – marketinška i multimedijska agencija iz Osijeka",

    /* ---------- header, izbornik, navigacija ---------- */
    "Skip to content": "Preskoči na sadržaj",
    "MENU": "IZBORNIK",
    "CLOSE": "ZATVORI",
    "About": "O nama",
    "Services": "Usluge",
    "Contact": "Kontakt",
    "Projects": "Projekti",
    "Main": "Glavni izbornik",
    "About / Services / Contact": "O nama / Usluge / Kontakt",
    "Sound": "Zvuk",
    "Pause": "Pauza",

    /* ---------- kategorije ---------- */
    "Advertising": "Oglašavanje",
    "Cinema": "Film",
    "Experience design": "Dizajn iskustava",
    "Social media": "Društvene mreže",
    "Software development": "Razvoj softvera",
    "Discover all the projects": "Pogledaj sve projekte",
    "Kategorije projekata": "Kategorije projekata",

    /* ---------- naslovnica ---------- */
    "Bringing together": "Okupljamo",
    "the best talents from each industry,": "najbolje talente iz svake branše",
    "we believe creativity is more": "i vjerujemo da je kreativnost više",
    "than expression. It’s a force": "od izražavanja. To je sila",
    "than expression. It's a force": "od izražavanja. To je sila",
    "that has meaningful resonance.": "koja ostavlja snažan trag.",

    /* ---------- footer ---------- */
    "Address": "Adresa",
    "Phone": "Telefon",
    "Email": "E-mail",
    "Pages": "Stranice",
    "Follow": "Prati nas",
    "Footer": "Podnožje",
    "Hrvatska": "Hrvatska",
    "Agency Redo. All rights reserved.": "Agency Redo. Sva prava pridržana.",
    "Terms & Conditions": "Uvjeti korištenja",

    /* ---------- kolačići ---------- */
    "Cookies": "Kolačići",
    "This website uses cookies. By continuing to browse, you accept the use of cookies.":
      "Ova stranica koristi kolačiće. Nastavkom pregledavanja prihvaćate njihovu upotrebu.",
    "Decline": "Odbij",
    "Accept": "Prihvati",

    /* ---------- About ---------- */
    "Based in Osijek, Croatia,": "Sa sjedištem u Osijeku,",
    "Agency Redo is a team of people from": "Agency Redo je tim ljudi iz",
    "marketing, production, software and PR": "marketinga, produkcije, softvera i PR-a",
    "combining all in one agency": "koji spaja sve u jednoj agenciji",
    "delivering results to over 20+ clients a month.": "i donosi rezultate za više od 20 klijenata mjesečno.",
    "Let's create something big, together!": "Stvorimo nešto veliko, zajedno!",
    "Let’s create something big, together!": "Stvorimo nešto veliko, zajedno!",
    "Powered by an in-house collective of 5 talents, a trusted regional network of creatives,\nand a deep sense of co-creation, we deliver strategic clarity, cultural relevance,\nand craft excellence to those willing to make a difference.":
      "Uz vlastiti tim od 5 talenata, pouzdanu regionalnu mrežu kreativaca\ni snažan osjećaj za zajedničko stvaranje, donosimo stratešku jasnoću, kulturnu relevantnost\ni vrhunsku izvedbu svima koji žele napraviti razliku.",
    "Our guiding principles": "Naša načela",
    "Authentic\ncommitment": "Iskrena\npredanost",
    "We take on projects we believe in. Passion, purpose, and impact guide everything we do.":
      "Prihvaćamo projekte u koje vjerujemo. Strast, svrha i utjecaj vode sve što radimo.",
    "Reliability &\ntransparency": "Pouzdanost\ni transparentnost",
    "We define objectives, scope, budget, and timing upfront. From the first presentation you see the full picture, creative and production together, ensuring serenity and trust throughout the whole process.":
      "Ciljeve, opseg, budžet i rokove definiramo unaprijed. Već od prve prezentacije vidite cijelu sliku, kreativu i produkciju zajedno, što donosi mir i povjerenje kroz cijeli proces.",
    "Flexibility\n& agility": "Fleksibilnost\ni okretnost",
    "We plug in exactly where you need us, from full campaigns support (strategy to final delivery), to standalone creative, production or post-production.":
      "Uključujemo se točno tamo gdje nas trebate, od podrške cijeloj kampanji (od strategije do isporuke) do samostalne kreative, produkcije ili postprodukcije.",
    "Tailor-made\nteams": "Timovi\npo mjeri",
    "We curate the right talents for their fit with your project’s DNA ensuring relevance and outstanding craft.":
      "Biramo prave talente prema DNK vašeg projekta, što jamči relevantnost i vrhunsku izvedbu.",
    "We curate the right talents for their fit with your project's DNA ensuring relevance and outstanding craft.":
      "Biramo prave talente prema DNK vašeg projekta, što jamči relevantnost i vrhunsku izvedbu.",
    "Co-creation\nat every step": "Zajedničko stvaranje\nu svakom koraku",
    "We shape every project together, from briefing to delivery. You collaborate directly with our experts at our studio, fostering collaboration, agility, and efficiency.":
      "Svaki projekt oblikujemo zajedno, od briefa do isporuke. Surađujete izravno s našim stručnjacima u našem studiju, što potiče suradnju, okretnost i učinkovitost.",
    "Proximity": "Blizina",
    "We are in the heart of Osijek so we can truly understand your world and your needs, delivering relevant work powered by our expertise, blending local insight with global experience.":
      "Nalazimo se u srcu Osijeka pa zaista razumijemo vaš svijet i vaše potrebe. Donosimo relevantan rad temeljen na našem znanju, spajajući lokalni uvid i globalno iskustvo.",

    /* ---------- Services ---------- */
    "Advertising & Experience design services": "Usluge oglašavanja i dizajna iskustava",
    "Client\nPartnership": "Partnerstvo\ns klijentom",
    "Creative\nStrategy": "Kreativna\nstrategija",
    "Brand identity\n& Design": "Identitet brenda\ni dizajn",
    "Experience design\n& Innovation": "Dizajn iskustava\ni inovacije",
    "Production": "Produkcija",
    "Post\nProduction": "Post-\nprodukcija",
    "Brief development": "Razrada briefa",
    "Budget & timeline supervision": "Nadzor budžeta i rokova",
    "Cross-team coordination": "Koordinacija timova",
    "Ongoing client support": "Stalna podrška klijentu",
    "Creative strategy & direction": "Kreativna strategija i režija",
    "Communication & content strategy": "Strategija komunikacije i sadržaja",
    "360° campaigns & comms plans": "360° kampanje i komunikacijski planovi",
    "Brand activations": "Aktivacije brenda",
    "Partnerships & brand collaborations": "Partnerstva i suradnje brendova",
    "Brand positioning": "Pozicioniranje brenda",
    "Brand platform": "Platforma brenda",
    "Visual identity": "Vizualni identitet",
    "Tone of voice": "Ton komunikacije",
    "Brand architecture & naming": "Arhitektura brenda i imenovanje",
    "Scenography": "Scenografija",
    "Immersive installations (VR, AR, spatial audio)": "Imerzivne instalacije (VR, AR, prostorni zvuk)",
    "Experiential events": "Doživljajni događaji",
    "Interactive content": "Interaktivni sadržaj",
    "Stage design": "Dizajn pozornice",
    "Movie set design": "Dizajn filmskog seta",
    "Technical direction & deployment": "Tehničko vodstvo i postavljanje",
    "Photos & videos": "Fotografije i videi",
    "2D/3D animation": "2D/3D animacija",
    "Talent curation & casting": "Odabir talenata i casting",
    "Set design, art direction, props, styling, HMC": "Scenografija, umjetničko vodstvo, rekviziti, styling, frizura i šminka",
    "Production management & logistics": "Vođenje produkcije i logistika",
    "Video editing": "Montaža videa",
    "Color grading": "Korekcija boja",
    "VFX & CGI": "VFX i CGI",
    "Sound design": "Dizajn zvuka",
    "Original music composition": "Skladanje originalne glazbe",
    "Voice-over recording & direction": "Snimanje i režija voice-overa",
    "Audio mix & mastering": "Miks i mastering zvuka",
    "Localization & multi-channel format versioning": "Lokalizacija i prilagodba formata za više kanala",
    "AI Workflows": "AI tijekovi rada",
    "Our clients": "Naši klijenti",
    "Cinema services": "Filmske usluge",
    "Cinema\nPost production\nsupervision": "Film\nnadzor\npostprodukcije",
    "Cinema\nPost production": "Film\npostprodukcija",
    "Post production\nsupervision": "Nadzor\npostprodukcije",
    "Post production": "Postprodukcija",
    "Define the overall film post-production strategy": "Definiranje cjelokupne strategije postprodukcije filma",
    "Oversee the entire image, sound, VFX workflow": "Nadzor cijelog procesa slike, zvuka i VFX-a",
    "Coordinate internal teams and external vendors": "Koordinacija internih timova i vanjskih dobavljača",
    "Plan sand secure post-production timelines": "Planiranje i osiguravanje rokova postprodukcije",
    "Plan and secure post-production timelines": "Planiranje i osiguravanje rokova postprodukcije",
    "Manage the budget and optimizes costs": "Upravljanje budžetom i optimizacija troškova",
    "Manage the budget and optimize costs": "Upravljanje budžetom i optimizacija troškova",
    "Ensure compliance of cinema deliverables": "Usklađenost filmskih isporuka sa standardima",
    "Sound editing & sound design": "Montaža i dizajn zvuka",
    "Foley": "Foley efekti",
    "ADR / dialogue recording": "ADR / snimanje dijaloga",
    "Mastering": "Mastering",

    /* ---------- usluge / kategorije (2026-12) ---------- */
    "Our services": "Naše usluge",
    "Web & app\ndevelopment": "Izrada weba\ni aplikacija",
    "Software\ndesign": "Dizajn\nsoftvera",
    "Photo/video\nproduction": "Foto i video\nprodukcija",
    "Social media\nmanagement": "Upravljanje\ndruštvenim mrežama",
    "Web & app development": "Izrada weba i aplikacija",
    "Software design": "Dizajn softvera",
    "Photo/video production": "Foto i video produkcija",
    "Social media management": "Upravljanje društvenim mrežama",
    "Marketing": "Marketing",
    "PR": "PR",
    "PRODUCTION": "PRODUKCIJA",
    "SOFTWARE": "SOFTVER",
    "Websites & landing pages": "Web stranice i landing stranice",
    "Web shops": "Web trgovine",
    "Mobile apps (iOS & Android)": "Mobilne aplikacije (iOS i Android)",
    "CMS & admin panels": "CMS i administracijska sučelja",
    "SEO optimization": "SEO optimizacija",
    "Maintenance & hosting": "Održavanje i hosting",
    "UX/UI design": "UX/UI dizajn",
    "Prototyping": "Izrada prototipova",
    "Custom software": "Softver po mjeri",
    "System architecture": "Arhitektura sustava",
    "Integrations & automation": "Integracije i automatizacija",
    "Content creation": "Izrada sadržaja",
    "Community management": "Upravljanje zajednicom",
    "Paid ads (Meta, TikTok, Google)": "Plaćeni oglasi (Meta, TikTok, Google)",
    "Analytics & reporting": "Analitika i izvještaji",
    "Media relations": "Odnosi s medijima",
    "Press releases": "Priopćenja za medije",
    "Crisis communication": "Krizna komunikacija",
    "LinkedIn": "LinkedIn",

    "Branding & design": "Branding i dizajn",
    "Branding\n& design": "Branding\ni dizajn",
    "Logo & visual identity": "Logotip i vizualni identitet",
    "Brand guidelines": "Knjiga standarda brenda",
    "Graphic design": "Grafički dizajn",
    "Packaging design": "Dizajn ambalaže",
    "Print & promotional materials": "Tiskani i promotivni materijali",
    "WEB&APP": "WEB I APLIKACIJE",
    "WEB & APP": "WEB I APLIKACIJE",
    /* ---------- Privatnost ---------- */
    "Privacy policy": "Politika privatnosti",
    "We only store what the site needs to work – no tracking, no ads. “Accept” also lets YouTube and Vimeo videos load automatically.": "Spremamo samo ono što je nužno za rad stranice – bez praćenja i oglasa. „Prihvati” dopušta i automatsko učitavanje videa s YouTubea i Vimea.",
    "Only necessary": "Samo nužno",
    "We use your details only to reply to you and delete them after 30 days.": "Vaše podatke koristimo samo za odgovor i brišemo ih nakon 30 dana.",
    "I agree that Agency Redo may store this brief for 30 days and contact me about the project.": "Slažem se da Agency Redo čuva ovaj brief 30 dana i kontaktira me u vezi s projektom.",
    "Files are deleted automatically 30 days after upload.": "Datoteke se automatski brišu 30 dana nakon slanja.",
    "Your name and comments are visible to anyone with this link and are deleted no later than 30 days after it expires.": "Vaše ime i komentare vidi svatko s ovim linkom, a brišu se najkasnije 30 dana nakon isteka linka.",
    "Play video (YouTube)": "Pokreni video (YouTube)",
    "Play video (Vimeo)": "Pokreni video (Vimeo)",
    "The video loads from YouTube, which receives your IP address.": "Video se učitava s YouTubea, koji pritom dobiva vašu IP adresu.",
    "The video loads from Vimeo, which receives your IP address.": "Video se učitava s Vimea, koji pritom dobiva vašu IP adresu.",
    /* ---------- Dijeljenje (/s/kod) ---------- */
    "Loading…": "Učitavam…",
    "Protected": "Zaštićeno",
    "Enter the code you received with the link.": "Upišite kod koji ste dobili uz link.",
    "Open": "Otvori",
    "Wrong code. Try again.": "Pogrešan kod. Pokušajte ponovno.",
    "This link doesn't exist or has expired.": "Ovaj link ne postoji ili je istekao.",
    "All": "Sve",
    "Selected": "Odabrano",
    "Select": "Odaberi",
    "available until": "dostupno do",
    "Download all": "Preuzmi sve",
    "Download": "Preuzmi",
    "Nothing selected yet – tap the heart on the photos you like.": "Još ništa nije odabrano – kliknite srce na fotografijama koje vam se sviđaju.",
    "No files yet.": "Još nema datoteka.",
    "Comments": "Komentari",
    "No comments yet.": "Još nema komentara.",
    "Write a comment…": "Napišite komentar…",
    "Add comment": "Dodaj komentar",
    "at": "na",
    "Your name": "Vaše ime",
    "So we know who left the feedback.": "Da znamo tko je ostavio povratnu informaciju.",
    "Name": "Ime",
    "Note (optional)": "Napomena (neobavezno)",
    "Cancel": "Odustani",
    "Continue": "Nastavi",
    "Happy with everything?": "Je li sve u redu?",
    "Offer": "Ponuda",
    "Item": "Stavka",
    "Qty": "Kol.",
    "Price": "Cijena",
    "Amount": "Iznos",
    "Subtotal": "Iznos",
    "Discount": "Popust",
    "VAT": "PDV",
    "Total": "Ukupno",
    "Notes": "Napomene",
    "Your answer": "Vaš odgovor",
    "Your name": "Vaše ime",
    "Decline": "Odbijam",
    "Accept offer": "Prihvaćam ponudu",
    "Your name and note are sent only to Agency Redo.": "Vaše ime i napomena šalju se samo agenciji Redo.",
    "Print / save as PDF": "Ispis / spremi kao PDF",
    "Valid until": "Vrijedi do",
    "Date": "Datum",
    "Offer no.": "Ponuda br.",
    "Thank you! The offer has been accepted. We'll be in touch shortly.": "Hvala! Ponuda je prihvaćena. Javit ćemo vam se uskoro.",
    "Thank you for letting us know. The offer has been declined.": "Hvala što ste nam javili. Ponuda je odbijena.",
    "This offer was accepted": "Ova ponuda je prihvaćena",
    "This offer was declined": "Ova ponuda je odbijena",
    "This offer has expired. Contact us for an updated one.": "Ponuda je istekla. Javite nam se za novu.",
    "This offer doesn't exist or is no longer available.": "Ova ponuda ne postoji ili više nije dostupna.",
    "Please enter your name.": "Upišite svoje ime.",
    "Decline this offer?": "Odbiti ovu ponudu?",
    "Not VAT registered.": "Nismo u sustavu PDV-a.",
    "Approve": "Odobravam",
    "Approved": "Odobreno",
    "Confirm that everything is good to go. You can add a note.": "Potvrdite da je sve spremno. Možete dodati napomenu.",
    "Something went wrong. Please try again.": "Nešto nije u redu. Pokušajte ponovno.",
    "Previous": "Prethodno",
    "Close": "Zatvori",
    "Preview": "Pregled",
    "Code": "Kod",
    /* ---------- Upload (/upload) ---------- */
    "Send us files": "Pošaljite nam datoteke",
    "Photos, videos, logos, documents – drop them here and we'll get them right away. Large files are fine.": "Fotografije, videi, logotipi, dokumenti – ubacite ih ovdje i odmah ćemo ih dobiti. Mogu i velike datoteke.",
    "Your name or company": "Vaše ime ili tvrtka",
    "Files": "Datoteke",
    "Drag files here": "Povucite datoteke ovdje",
    "or": "ili",
    "click to choose": "kliknite za odabir",
    "– up to 5 GB per file": "– do 5 GB po datoteci",
    "Note": "Poruka",
    "Send files": "Pošalji datoteke",
    "Too large (max 5 GB)": "Prevelika (max 5 GB)",
    "Empty file": "Prazna datoteka",
    "Sent": "Poslano",
    "Not sent": "Nije poslano",
    "Remove": "Ukloni",
    "Please enter your name.": "Upišite svoje ime.",
    "Please add at least one file.": "Dodajte barem jednu datoteku.",
    "Uploading isn't set up yet. Please email us the files.": "Slanje još nije postavljeno. Pošaljite nam datoteke mailom.",
    "Don't close this page until it's done.": "Ne zatvarajte stranicu dok slanje ne završi.",
    "Some files weren't sent. Press the button again to retry.": "Neke datoteke nisu poslane. Kliknite gumb ponovno.",
    "Your files have arrived. We'll be in touch.": "Datoteke su stigle. Javit ćemo vam se.",
    "Send more files": "Pošalji još datoteka",
    /* ---------- Brief (brief.html) ---------- */
    "Let's start a project": "Započnimo projekt",
    "Fill in a short brief – just a few clicks, about 2 minutes.": "Ispunite kratki brief – samo nekoliko klikova, oko 2 minute.",
    "Fill in the brief": "Ispunite brief",
    "Budget": "Budžet",
    "Up to 500 €": "Do 500 €",
    "What kind of video?": "Kakav video?",
    "Promo video": "Promo video",
    "Event video": "Video s događaja",
    "TV commercial": "TV reklama",
    "Company story": "Priča o tvrtki",
    "Product demo": "Prikaz proizvoda",
    "Testimonial": "Iskustva klijenata",
    "Case study video": "Case study video",
    "Interview video": "Intervju",
    "How-to video": "Video upute (how-to)",
    "Documentary": "Dokumentarac",
    "Cooking video": "Video kuhanja",
    "Format": "Format",
    "Vertical (9:16)": "Vertikalni (9:16)",
    "Horizontal (16:9)": "Horizontalni (16:9)",
    "Both": "Oboje",
    "Video length": "Trajanje videa",
    "Where is the project / shoot?": "Gdje je projekt / snimanje?",
    "(city or place – optional)": "(grad ili mjesto – neobavezno)",
    "Just click what fits – it takes about 2 minutes.": "Samo kliknite što vam odgovara – traje oko 2 minute.",
    "What you need": "Što trebate",
    "Timeline": "Rok",
    "What can we do for you?": "Što možemo napraviti za vas?",
    "(pick one or more)": "(odaberite jedno ili više)",
    "What kind of project is it?": "Kakav je to projekt?",
    "Main goal": "Glavni cilj",
    "More customers / sales": "Više kupaca / prodaje",
    "Brand awareness": "Prepoznatljivost brenda",
    "A fresh, modern look": "Svjež, moderan izgled",
    "Launching something new": "Lansiranje nečeg novog",
    "Save time / automate": "Uštedjeti vrijeme / automatizirati",
    "Colours": "Boje",
    "Black & white": "Crno-bijelo",
    "Neutral / beige": "Neutralno / bež",
    "Warm tones": "Topli tonovi",
    "Cool tones": "Hladni tonovi",
    "Earth / green": "Zemljani / zeleni",
    "Colourful": "Šareno",
    "We already have brand colours": "Već imamo boje brenda",
    "How should it sound?": "Kakav ton komunikacije?",
    "When do you need it?": "Kada vam treba?",
    "As soon as possible": "Što prije",
    "Within a month": "Unutar mjesec dana",
    "1–3 months": "1–3 mjeseca",
    "Flexible": "Fleksibilno",
    "Do you already have a logo / visual identity?": "Imate li već logo / vizualni identitet?",
    "Yes, complete": "Da, kompletan",
    "Only a logo": "Samo logo",
    "No, starting from scratch": "Ne, krećemo od nule",
    "Anything else?": "Još nešto?",
    "(optional – a sentence or a link you like is enough)": "(neobavezno – dovoljna je rečenica ili link koji vam se sviđa)",
    "Brief projekta – Agency Redo": "Brief projekta – Agency Redo",
    "Project brief": "Brief projekta",
    "Tell us about your project. The more we know, the better we can prepare – it takes about 10 minutes.": "Recite nam nešto o svom projektu. Što više znamo, bolje se možemo pripremiti – treba oko 10 minuta.",
    "About you": "O vama",
    "The project": "Projekt",
    "Audience & brand": "Publika i brend",
    "Style": "Stil",
    "Timeline & details": "Rokovi i detalji",
    "Company / brand": "Tvrtka / brend",
    "Current website or social media": "Trenutna web stranica ili društvene mreže",
    "What do you need?": "Što vam treba?",
    "Not sure yet": "Još nisam siguran/na",
    "Type of project": "Vrsta projekta",
    "New project": "Novi projekt",
    "Redesign / refresh": "Redizajn / osvježenje",
    "Ongoing collaboration": "Dugoročna suradnja",
    "One-off campaign": "Jednokratna kampanja",
    "Describe the project in a few sentences": "Opišite projekt u nekoliko rečenica",
    "What should the project achieve?": "Što projekt treba postići?",
    "(goals)": "(ciljevi)",
    "What isn't working right now?": "Što trenutno ne funkcionira?",
    "Who is it for?": "Kome je namijenjeno?",
    "(age, interests, location…)": "(dob, interesi, lokacija…)",
    "Competitors or brands you look up to": "Konkurencija ili brendovi na koje se ugledate",
    "(names or links)": "(imena ili linkovi)",
    "Do you already have a visual identity?": "Imate li već vizualni identitet?",
    "Yes, a complete brand book": "Da, cijelu knjigu standarda",
    "Logo and colours only": "Samo logo i boje",
    "No, we're starting from scratch": "Ne, krećemo od nule",
    "What must stay the same?": "Što mora ostati isto?",
    "(logo, colours, slogan… – optional)": "(logo, boje, slogan… – neobavezno)",
    "Which style feels like you?": "Koji stil vam odgovara?",
    "(pick as many as you like)": "(odaberite koliko god želite)",
    "Minimal": "Minimalistički",
    "Bold & loud": "Hrabar i glasan",
    "Elegant / luxury": "Elegantan / luksuzan",
    "Playful": "Razigran",
    "Corporate": "Korporativan",
    "Tech / futuristic": "Tehnološki / futuristički",
    "Warm / natural": "Topao / prirodan",
    "Retro": "Retro",
    "Artistic / experimental": "Umjetnički / eksperimentalan",
    "Serious": "Ozbiljan",
    "Friendly": "Prijateljski",
    "Witty": "Duhovit",
    "Inspiring": "Inspirativan",
    "Expert": "Stručan",
    "Three words that should describe the result": "Tri riječi koje trebaju opisati rezultat",
    "Colours you love": "Boje koje volite",
    "Colours or styles to avoid": "Boje ili stilovi koje treba izbjeći",
    "Examples you like": "Primjeri koji vam se sviđaju",
    "(links to websites, videos, Instagram…)": "(linkovi na web stranice, videe, Instagram…)",
    "When should it be ready?": "Do kada treba biti gotovo?",
    "Important dates": "Važni datumi",
    "(launch, event, season… – optional)": "(lansiranje, događaj, sezona… – neobavezno)",
    "How did you hear about us?": "Kako ste čuli za nas?",
    "Recommendation": "Preporuka",
    "Anything else we should know?": "Još nešto što bismo trebali znati?",
    "I agree that Agency Redo may store this brief and contact me about the project.": "Slažem se da Agency Redo spremi ovaj brief i kontaktira me u vezi projekta.",
    "Thank you!": "Hvala!",
    "We've received your brief. We'll go through it and get back to you soon.": "Primili smo vaš brief. Proći ćemo kroz njega i uskoro vam se javiti.",
    "Back to homepage": "Natrag na početnu",
    "Back": "Natrag",
    "Next": "Dalje",
    "Send brief": "Pošalji brief",
    "Please fill in the marked fields.": "Ispunite označena polja.",
    "Fill in the project brief": "Ispunite brief projekta",
    "Have a project in mind?": "Imate projekt na umu?",

    /* ---------- Projects ---------- */
    "Projects coming soon.": "Projekti uskoro.",
    "Client": "Klijent",
    "Location": "Lokacija",
    "Year": "Godina",
    "Website": "Web stranica",
    "About the project": "O projektu",
    "Goal & task": "Cilj i zadatak",
    "Video": "Video",

    /* ---------- Contact ---------- */
    "Let's create\nsomething big,\ntogether!": "Stvorimo\nnešto veliko,\nzajedno!",
    "Let’s create\nsomething big,\ntogether!": "Stvorimo\nnešto veliko,\nzajedno!",
    "Full name": "Ime i prezime",
    "Service you're interested in": "Usluga koja vas zanima",
    "Service you’re interested in": "Usluga koja vas zanima",
    "Other": "Ostalo",
    "Message": "Poruka",
    "(optional)": "(neobavezno)",
    "Send": "Pošalji",
    "Sending…": "Slanje…",
    "Please fill in your name, a valid email and the service.": "Upišite ime, ispravan e-mail i odaberite uslugu.",
    "Thank you! We'll get back to you soon.": "Hvala! Javit ćemo vam se uskoro.",
    "Something went wrong. Please try again or email us directly.": "Nešto nije u redu. Pokušajte ponovno ili nam pišite izravno na e-mail."
  };

  const LS_KEY = "redo-lang";
  const store = {
    get() { try { return localStorage.getItem(LS_KEY); } catch (e) { return null; } },
    set(v) { try { localStorage.setItem(LS_KEY, v); } catch (e) {} }
  };
  const lang = store.get() === "en" ? "en" : "hr"; // hrvatski je glavni jezik

  // normalizacija: razmaci u svakom redu se sažmu, redovi se spoje s "\n"
  const normLines = (s) => String(s).split(/\r?\n/).map((l) => l.replace(/\s+/g, " ").trim()).join("\n").replace(/^\n+|\n+$/g, "");
  const normFlat = (s) => String(s).replace(/\s+/g, " ").trim();

  const map = new Map();
  const looksLikeLink = (s) => /^(https?:\/\/)?(www\.)?[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(String(s).trim());
  // tekst je već na hrvatskom (kvačice ili tipične hrvatske riječi) – ne „prevodi” ga na hrvatski
  const looksCroatian = (s) => /[čćžšđ]/i.test(s) || /(^|[^\p{L}])(o nama|nama|je|za|smo|su|početna|radovi|usluge|kontakt|projekti|naše|naši|vaše|vaši|koji|koja|kako|što|sve|sa sjedištem)([^\p{L}]|$)/iu.test(s);
  const addPairs = (obj, fromHr) => {
    Object.keys(obj || {}).forEach((en) => {
      const hr = obj[en];
      if (typeof hr !== "string" || !hr.trim()) return;
      if (!fromHr && looksCroatian(en)) return; // npr. "O nama" → "Oh ime" (pogrešan automatski prijevod)
      // greškom upisan link umjesto prijevoda (npr. "Website" → "nekastranica.hr") – preskoči
      if (looksLikeLink(hr) && !looksLikeLink(en)) return;
      map.set(normLines(en).toLowerCase(), normLines(hr));
      map.set(normFlat(en).toLowerCase(), normLines(hr));
    });
  };
  addPairs(DICT);

  const isUpper = (s) => /[A-ZČĆŽŠĐ]/.test(s) && s === s.toUpperCase();

  // prevedi jedan tekst (vrati null ako nema prijevoda)
  function tr(raw) {
    const s = normLines(raw);
    if (!s || !/[A-Za-z]/.test(s)) return null;
    let hit = map.get(s.toLowerCase());
    if (hit == null) hit = map.get(normFlat(raw).toLowerCase());
    if (hit == null) {
      // "+ stavka" (popis usluga)
      const m = s.match(/^([+–\-•]\s+)(.+)$/);
      if (m) { const t = tr(m[2]); return t == null ? null : m[1] + t; }
      // "Kategorija / 2026"
      if (s.indexOf(" / ") > 0) {
        const parts = s.split(" / ");
        const out = parts.map((p) => tr(p));
        if (out.some((x) => x != null)) return out.map((x, i) => (x == null ? parts[i] : x)).join(" / ");
      }
      return null;
    }
    return isUpper(s) && s.replace(/[^A-Za-zČĆŽŠĐčćžšđ]/g, "").length > 3 ? hit.toUpperCase() : hit; // kratice (AD, PR) ne pretvaraj u VELIKA slova
  }

  const SKIP = { SCRIPT: 1, STYLE: 1, NOSCRIPT: 1, TEXTAREA: 1, svg: 1, SVG: 1, CODE: 1 };
  const ATTRS = ["placeholder", "aria-label", "alt", "data-label"];
  const skipEl = (n) => !n || SKIP[n.nodeName] || (n.closest && n.closest("[data-no-i18n], svg, textarea, .pc-name, .pc-media, .pv-title, .pv-client, .clients-grid"));

  // element čiji je sadržaj samo tekst + <br> (naslovi u više redova)
  function translateBlock(elm) {
    const kids = Array.from(elm.childNodes);
    if (!kids.length || !kids.some((k) => k.nodeName === "BR")) return false;
    if (!kids.every((k) => k.nodeType === 3 || k.nodeName === "BR")) return false;
    const src = kids.map((k) => (k.nodeType === 3 ? k.nodeValue : "\n")).join("");
    const t = tr(src);
    if (t == null) return false;
    elm.textContent = "";
    t.split("\n").forEach((line, i) => {
      if (i) elm.appendChild(document.createElement("br"));
      const tn = document.createTextNode(line);
      tn.__redoOut = line;
      elm.appendChild(tn);
    });
    return true;
  }

  function translateText(node) {
    const v = node.nodeValue;
    if (!v || !v.trim()) return;
    if (node.__redoOut === v) return; // već prevedeno – ne prevodi prijevod (sprječava beskonačnu petlju)
    const t = tr(v);
    if (t == null || t === normLines(v)) return;
    const lead = v.match(/^\s*/)[0], trail = v.match(/\s*$/)[0];
    const out = (lead ? " " : "") + t + (trail ? " " : "");
    node.__redoOut = out;
    if (out !== v) node.nodeValue = out;
  }

  function translateAttrs(elm) {
    ATTRS.forEach((a) => {
      if (!elm.hasAttribute(a)) return;
      const cur = elm.getAttribute(a);
      const key = "__redo_" + a;
      if (elm[key] === cur) return; // već prevedeno
      const t = tr(cur);
      if (t == null || t === cur) return;
      elm[key] = t;
      elm.setAttribute(a, t);
    });
  }

  function translateTree(root) {
    if (!root || !active) return;
    if (root.nodeType === 3) { if (!skipEl(root.parentElement)) translateText(root); return; }
    if (root.nodeType !== 1 || skipEl(root)) return;
    const els = [root].concat(Array.from(root.querySelectorAll("*")));
    els.forEach((e) => {
      if (skipEl(e)) return;
      translateAttrs(e);
      translateBlock(e);
    });
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const texts = [];
    while (w.nextNode()) texts.push(w.currentNode);
    texts.forEach((n) => { if (!skipEl(n.parentElement)) translateText(n); });
  }

  /* ---------- gumb HR / EN u headeru ---------- */
  function addSwitch() {
    const header = document.getElementById("header");
    if (!header || header.querySelector(".lang-switch")) return;
    const wrap = document.createElement("div");
    wrap.className = "lang-switch";
    wrap.setAttribute("data-no-i18n", "");
    wrap.setAttribute("role", "group");
    wrap.setAttribute("aria-label", lang === "hr" ? "Jezik" : "Language");
    ["hr", "en"].forEach((code, i) => {
      if (i) { const s = document.createElement("span"); s.className = "lang-sep"; s.textContent = "/"; wrap.appendChild(s); }
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = code.toUpperCase();
      b.lang = code;
      b.className = "lang-btn" + (code === lang ? " is-active" : "");
      b.setAttribute("aria-pressed", code === lang ? "true" : "false");
      b.addEventListener("click", () => {
        if (code === lang) return;
        store.set(code);
        document.body.classList.add("is-leaving-page");
        setTimeout(() => location.reload(), 250);
      });
      wrap.appendChild(b);
    });
    const toggle = header.querySelector(".menu-toggle");
    header.insertBefore(wrap, toggle || null);
  }

  let observer = null;
  let active = false;
  // pairsHr: tekst → hrvatski, pairsEn: tekst → engleski (oba radi admin automatski)
  function init(pairsHr, pairsEn) {
    document.documentElement.lang = lang;
    addSwitch();
    if (lang !== "hr") {
      // naslov kartice na engleskom (HTML naslov je hrvatski, zbog Googlea)
      const en = document.querySelector('meta[name="redo:title-en"]');
      if (en && en.content) document.title = en.content;
      // tekstovi koji su u adminu napisani na hrvatskom → engleski
      map.clear();
      addPairs(pairsEn, true);
      if (!map.size) return;
    } else {
      addPairs(pairsHr);
      const t = tr(document.title);
      if (t) document.title = t;
    }
    active = true;
    translateTree(document.body);
    // tekst koji se doda kasnije (prozor projekta, poruke forme...)
    if (!observer && "MutationObserver" in window) {
      observer = new MutationObserver((list) => {
        list.forEach((m) => {
          if (m.type === "characterData") { if (!skipEl(m.target.parentElement)) translateText(m.target); return; }
          if (m.type === "attributes") { translateAttrs(m.target); return; }
          m.addedNodes.forEach((n) => translateTree(n));
        });
      });
      observer.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    }
  }

  window.REDO_I18N = { lang, DICT, tr, init, normLines };
})();
