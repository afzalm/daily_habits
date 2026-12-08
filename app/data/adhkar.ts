import type { DhikrItem } from '~/types/khatam'

export const ADHKAR_ITEMS: DhikrItem[] = [
  // =========================================================================
  // MORNING ADHKAR (Integrated from Dhikr.md — Masnun & Comprehensive Morning Wird)
  // =========================================================================
  {
    id: 'morning-opening-nimah',
    category: 'morning',
    title: 'Opening Morning Duʿāʾ (Blessing & Well-Being)',
    arabic:
      'اَللّٰهُمَّ إِنِّي أَصْبَحْتُ مِنْكَ فِي نِعْمَةٍ وَعَافِيَةٍ وَسِتْرٍ، فَأَتِمَّ عَلَيَّ نِعْمَتَكَ وَعَافِيَتَكَ وَسِتْرَكَ فِي الدُّنْيَا وَالْآخِرَةِ',
    transliteration:
      'Allāhumma innī aṣbaḥtu minka fī niʿmatin wa ʿāfiyatin wa sitr, fa-atimm ʿalayya niʿmataka wa ʿāfiyataka wa sitraka fid-dunyā wal-ākhirah.',
    translation:
      'O Allah, I have entered the morning in blessing, well-being, and concealment from You; complete Your blessing, well-being, and concealment upon me in this world and the Hereafter.',
    reference: 'Ibn as-Sunni · Morning Wird',
    targetCount: 1,
  },
  {
    id: 'morning-hayyu-qayyum',
    category: 'morning',
    title: 'Yā Ḥayyu Yā Qayyūm',
    arabic:
      'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ',
    transliteration:
      'Yā Ḥayyu yā Qayyūm bi-raḥmatika astaghīth, aṣliḥ lī shaʾnī kullah, wa lā takilnī ilā nafsī ṭarfata ʿayn.',
    translation:
      'O Ever-Living, O Sustainer, in Your mercy I seek relief. Set right all my affairs and do not leave me to myself even for the blink of an eye.',
    reference: 'An-Nasa’i · Al-Hakim',
    targetCount: 1,
  },
  {
    id: 'morning-surah-rum',
    category: 'morning',
    title: 'Tasbīḥ — Sūrah Ar-Rūm (30:17–19)',
    arabic:
      'فَسُبْحَانَ اللهِ حِينَ تُمْسُونَ وَحِينَ تُصْبِحُونَ، وَلَهُ الْحَمْدُ فِي السَّمَاوَاتِ وَالْأَرْضِ وَعَشِيًّا وَحِينَ تُظْهِرُونَ، يُخْرِجُ الْحَيَّ مِنَ الْمَيِّتِ وَيُخْرِجُ الْمَيِّتَ مِنَ الْحَيِّ وَيُحْيِي الْأَرْضَ بَعْدَ مَوْتِهَا، وَكَذٰلِكَ تُخْرَجُونَ',
    transliteration: 'Fa-subḥānAllāhi ḥīna tumsūna wa ḥīna tuṣbiḥūn…',
    translation:
      'So exalted is Allah when you reach the evening and when you reach the morning. And to Him is all praise throughout the heavens and the earth.',
    reference: 'Sūrah Ar-Rūm 30:17–19',
    targetCount: 1,
  },
  {
    id: 'morning-hashr-last-3',
    category: 'morning',
    title: 'Sūrah Al-Ḥashr — Last 3 Āyahs (59:22–24)',
    arabic:
      'هُوَ اللهُ الَّذِي لَا إِلٰهَ إِلَّا هُوَ، عَالِمُ الْغَيْبِ وَالشَّهَادَةِ، هُوَ الرَّحْمٰنُ الرَّحِيمُ، هُوَ اللهُ الَّذِي لَا إِلٰهَ إِلَّا هُوَ، الْمَلِكُ الْقُدُّوسُ السَّلَامُ الْمُؤْمِنُ الْمُهَيْمِنُ الْعَزِيزُ الْجَبَّارُ الْمُتَكَبِّرُ، سُبْحَانَ اللهِ عَمَّا يُشْرِكُونَ، هُوَ اللهُ الْخَالِقُ الْبَارِئُ الْمُصَوِّرُ، لَهُ الْأَسْمَاءُ الْحُسْنَى، يُسَبِّحُ لَهُ مَا فِي السَّمَاوَاتِ وَالْأَرْضِ، وَهُوَ الْعَزِيزُ الْحَكِيمُ',
    transliteration: 'Huwallāhul-ladhī lā ilāha illā huwa ʿālimul-ghaybi wash-shahādah…',
    translation:
      'Preceded by 3× Aʿūdhu billāhis-samīʿil-ʿalīmi minash-shayṭānir-rajīm.',
    reference: 'Sūrah Al-Ḥashr 59:22–24 · Tirmidhi 2922',
    targetCount: 1,
  },
  {
    id: 'morning-kursi',
    category: 'morning',
    title: 'Āyat al-Kursī',
    arabic:
      'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
    transliteration: 'Allāhu lā ilāha illā huwal-ḥayyul-qayyūm…',
    translation:
      'Whoever recites it in the morning is protected until the evening.',
    reference: 'Al-Baqarah 2:255',
    targetCount: 1,
  },
  {
    id: 'morning-ikhlas',
    category: 'morning',
    title: 'Sūrah Al-Ikhlāṣ (112) — Morning',
    bismillah: true,
    arabic:
      'قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ',
    transliteration:
      'Qul huwallāhu aḥad. Allāhuṣ-ṣamad. Lam yalid wa lam yūlad. Wa lam yakul-lahu kufuwan aḥad.',
    translation:
      'Reciting Al-Ikhlāṣ, Al-Falaq, and An-Nās three times in the morning and evening suffices against every harm (Abu Dawud 5082 · Tirmidhi 3575).',
    reference: 'Sūrah Al-Ikhlāṣ 112:1–4 · Abu Dawud 5082',
    targetCount: 3,
  },
  {
    id: 'morning-falaq',
    category: 'morning',
    title: 'Sūrah Al-Falaq (113) — Morning',
    bismillah: true,
    arabic:
      'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ ۝ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ',
    transliteration:
      'Qul aʿūdhu bi-rabbil-falaq. Min sharri mā khalaq. Wa min sharri ghāsiqin idhā waqab. Wa min sharrin-naffāthāti fil-ʿuqad. Wa min sharri ḥāsidin idhā ḥasad.',
    translation:
      'Say, I seek refuge in the Lord of daybreak from the evil of what He created, from the darkness when it settles, from the blowers in knots, and from the envier when he envies.',
    reference: 'Sūrah Al-Falaq 113:1–5 · Abu Dawud 5082',
    targetCount: 3,
  },
  {
    id: 'morning-nas',
    category: 'morning',
    title: 'Sūrah An-Nās (114) — Morning',
    bismillah: true,
    arabic:
      'قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ',
    transliteration:
      'Qul aʿūdhu bi-rabbin-nās. Malikin-nās. Ilāhin-nās. Min sharril-waswāsil-khannās. Alladhī yuwaswisu fī ṣudūrin-nās. Minal-jinnati wan-nās.',
    translation:
      'Say, I seek refuge in the Lord of mankind, the Sovereign of mankind, the God of mankind, from the evil of the retreating whisperer who whispers into the breasts of mankind, from among the jinn and mankind.',
    reference: 'Sūrah An-Nās 114:1–6 · Abu Dawud 5082',
    targetCount: 3,
  },
  {
    id: 'morning-asbahna',
    category: 'morning',
    title: 'Entering the Morning (Aṣbaḥnā)',
    arabic:
      'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلٰهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي هٰذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هٰذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ',
    transliteration:
      'Aṣbaḥnā wa aṣbaḥal-mulku lillāh, wal-ḥamdu lillāh, lā ilāha illallāhu waḥdahu lā sharīka lah…',
    translation:
      'We have reached the morning and all sovereignty belongs to Allah. My Lord, I ask You for the good of this day and what follows it, and seek refuge from its evil.',
    reference: 'Sahih Muslim 2723',
    targetCount: 1,
  },
  {
    id: 'morning-sayyid-istighfar',
    category: 'morning',
    title: 'Sayyid al-Istighfār',
    arabic:
      'اَللّٰهُمَّ أَنْتَ رَبِّي لَا إِلٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي، فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
    transliteration: 'Allāhumma anta rabbī lā ilāha illā ant, khalaqtanī wa anā ʿabduk…',
    translation:
      'O Allah, You are my Lord, none has the right to be worshipped except You. Forgive me, for none forgives sins except You.',
    reference: 'Sahih al-Bukhari 6306',
    targetCount: 1,
  },
  {
    id: 'morning-ushhiduka',
    category: 'morning',
    title: 'Witnessing Tawḥīd',
    arabic:
      'اَللّٰهُمَّ إِنِّي أَصْبَحْتُ أُشْهِدُكَ، وَأُشْهِدُ حَمَلَةَ عَرْشِكَ، وَمَلَائِكَتَكَ، وَجَمِيعَ خَلْقِكَ، أَنَّكَ أَنْتَ اللهُ لَا إِلٰهَ إِلَّا أَنْتَ وَحْدَكَ لَا شَرِيكَ لَكَ، وَأَنَّ مُحَمَّدًا عَبْدُكَ وَرَسُولُكَ',
    transliteration:
      'Allāhumma innī aṣbaḥtu ushhiduka wa ushhidu ḥamalata ʿarshika wa malāʾikataka wa jamīʿa khalqik…',
    translation:
      'O Allah, I call You, the bearers of Your Throne, Your angels, and all creation to witness that You are Allah alone and Muhammad ﷺ is Your servant and Messenger.',
    reference: 'Abu Dawud 5069',
    targetCount: 4,
  },
  {
    id: 'morning-afini',
    category: 'morning',
    title: 'Health & Protection from Poverty',
    arabic:
      'اَللّٰهُمَّ عَافِنِي فِي بَدَنِي، اَللّٰهُمَّ عَافِنِي فِي سَمْعِي، اَللّٰهُمَّ عَافِنِي فِي بَصَرِي، لَا إِلٰهَ إِلَّا أَنْتَ، اَللّٰهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْكُفْرِ وَالْفَقْرِ، وَأَعُوذُ بِكَ مِنْ عَذَابِ الْقَبْرِ، لَا إِلٰهَ إِلَّا أَنْتَ',
    transliteration:
      'Allāhumma ʿāfinī fī badanī, Allāhumma ʿāfinī fī samʿī, Allāhumma ʿāfinī fī baṣarī…',
    translation:
      'O Allah, grant me health in my body, hearing, and sight. I seek refuge in You from disbelief, poverty, and the punishment of the grave.',
    reference: 'Abu Dawud 5090',
    targetCount: 3,
  },
  {
    id: 'morning-hasbiyallah',
    category: 'morning',
    title: 'ḤasbiyAllāh (Sufficiency in Allah)',
    arabic:
      'حَسْبِيَ اللهُ لَا إِلٰهَ إِلَّا هُوَ، عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ',
    transliteration:
      'ḤasbiyAllāhu lā ilāha illā huwa, ʿalayhi tawakkaltu wa huwa rabbul-ʿarshil-ʿaẓīm.',
    translation:
      'Allah is sufficient for me; there is no deity except Him. Upon Him I rely, and He is the Lord of the Mighty Throne.',
    reference: 'Abu Dawud 5081',
    targetCount: 7,
  },
  {
    id: 'morning-afwa-afiyah',
    category: 'morning',
    title: 'Pardon & Complete Protection',
    arabic:
      'اَللّٰهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ، اَللّٰهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي دِينِي وَدُنْيَايَ وَأَهْلِي وَمَالِي، اَللّٰهُمَّ اسْتُرْ عَوْرَاتِي وَآمِنْ رَوْعَاتِي، اَللّٰهُمَّ احْفَظْنِي مِنْ بَيْنِ يَدَيَّ وَمِنْ خَلْفِي، وَعَنْ يَمِينِي وَعَنْ شِمَالِي، وَمِنْ فَوْقِي، وَأَعُوذُ بِعَظَمَتِكَ أَنْ أُغْتَالَ مِنْ تَحْتِي',
    transliteration: 'Allāhumma innī asʾalukal-ʿafwa wal-ʿāfiyata fid-dunyā wal-ākhirah…',
    translation:
      'O Allah, I ask You for pardon and well-being in my religion, worldly affairs, family, and wealth. Conceal my faults, calm my fears, and guard me from every direction.',
    reference: 'Abu Dawud 5074 · Ibn Majah 3871',
    targetCount: 1,
  },
  {
    id: 'morning-bismillah-protection',
    category: 'morning',
    title: 'Protection in Allah’s Name',
    arabic:
      'بِسْمِ اللهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    transliteration:
      'Bismillāhil-ladhī lā yaḍurru maʿas-mihi shayʾun fil-arḍi wa lā fis-samāʾi wa huwas-samīʿul-ʿalīm.',
    translation:
      'In the Name of Allah, with whose Name nothing on earth or in the heavens can cause harm, and He is the All-Hearing, the All-Knowing.',
    reference: 'Abu Dawud 5088 · Tirmidhi 3388',
    targetCount: 3,
  },
  {
    id: 'morning-radiytu',
    category: 'morning',
    title: 'Contentment with Allah',
    arabic:
      'رَضِيتُ بِاللهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا',
    transliteration:
      'Raḍītu billāhi rabban, wa bil-islāmi dīnan, wa bi-Muḥammadin ﷺ nabiyyā.',
    translation:
      'I am pleased with Allah as my Lord, with Islam as my religion, and with Muhammad ﷺ as my Prophet.',
    reference: 'Abu Dawud 5072',
    targetCount: 3,
  },
  {
    id: 'morning-ilman-nafia',
    category: 'morning',
    title: 'Beneficial Knowledge & Provision',
    arabic:
      'اَللّٰهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',
    transliteration:
      'Allāhumma innī asʾaluka ʿilman nāfiʿan, wa rizqan ṭayyiban, wa ʿamalan mutaqabbalā.',
    translation:
      'O Allah, I ask You for beneficial knowledge, pure provision, and accepted deeds.',
    reference: 'Ibn Majah 925',
    targetCount: 1,
  },
  {
    id: 'morning-subhanallah-adada',
    category: 'morning',
    title: 'SubḥānAllāhi wa biḥamdih (ʿAdada Khalqih)',
    arabic:
      'سُبْحَانَ اللهِ وَبِحَمْدِهِ، عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ',
    transliteration:
      'SubḥānAllāhi wa biḥamdihi, ʿadada khalqihi, wa riḍā nafsihi, wa zinata ʿarshihi, wa midāda kalimātih.',
    translation:
      'Glory and praise be to Allah by the number of His creation, by His pleasure, by the weight of His Throne, and by the ink of His words.',
    reference: 'Sahih Muslim 2726',
    targetCount: 3,
  },
  {
    id: 'morning-salawat',
    category: 'morning',
    title: 'Ṣalawāt upon the Prophet ﷺ',
    arabic: 'اَللّٰهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ',
    transliteration: 'Allāhumma ṣalli wa sallim ʿalā nabiyyinā Muḥammad.',
    translation: 'O Allah, send peace and blessings upon our Prophet Muhammad ﷺ.',
    reference: 'At-Tabarani · Morning & Evening Wird',
    targetCount: 10,
  },
  {
    id: 'morning-tahlil-100',
    category: 'morning',
    title: '100× Tahlīl (Daily Shield)',
    arabic:
      'لَا إِلٰهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ',
    transliteration:
      'Lā ilāha illallāhu waḥdahu lā sharīka lah, lahul-mulku wa lahul-ḥamdu wa huwa ʿalā kulli shayʾin qadīr.',
    translation:
      'Reciting 100 times grants the reward of freeing ten slaves, 100 good deeds, 100 sins erased, and protection from Shaytan until evening.',
    reference: 'Sahih al-Bukhari 6403 · Sahih Muslim 2691',
    targetCount: 100,
  },
  {
    id: 'morning-subhanallah',
    category: 'morning',
    title: 'SubḥānAllāhi wa biḥamdih',
    arabic: 'سُبْحَانَ اللهِ وَبِحَمْدِهِ',
    transliteration: 'SubḥānAllāhi wa biḥamdih.',
    translation: 'Glory be to Allah and praise be to Him.',
    reference: 'Sahih Muslim 2692',
    targetCount: 100,
  },
  {
    id: 'morning-istighfar-100',
    category: 'morning',
    title: 'Astaghfirullāha wa atūbu ilayh',
    arabic: 'أَسْتَغْفِرُ اللهَ وَأَتُوبُ إِلَيْهِ',
    transliteration: 'Astaghfirullāha wa atūbu ilayh.',
    translation: 'I seek the forgiveness of Allah and repent to Him.',
    reference: 'Sahih al-Bukhari 6307 · Sahih Muslim 2702',
    targetCount: 100,
  },

  // =========================================================================
  // EVENING ADHKAR
  // =========================================================================
  {
    id: 'evening-kursi',
    category: 'evening',
    title: 'Āyat al-Kursī',
    arabic:
      'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
    transliteration: 'Allāhu lā ilāha illā huwal-ḥayyul-qayyūm…',
    translation: 'Whoever recites it in the evening is protected until the morning.',
    reference: 'Al-Baqarah 2:255',
    targetCount: 1,
  },
  {
    id: 'evening-amsayna',
    category: 'evening',
    title: 'Entering the Evening (Amsaynā)',
    arabic:
      'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
    transliteration:
      'Amsaynā wa amsal-mulku lillāh, wal-ḥamdu lillāh, lā ilāha illallāhu waḥdahu lā sharīka lah.',
    translation:
      'We have reached the evening and all sovereignty belongs to Allah, and all praise is for Allah.',
    reference: 'Sahih Muslim 2723',
    targetCount: 1,
  },
  {
    id: 'evening-kalimat',
    category: 'evening',
    title: 'Refuge in Allah’s Perfect Words',
    arabic: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
    transliteration: 'Aʿūdhu bi-kalimātillāhit-tāmmāti min sharri mā khalaq.',
    translation:
      'I seek refuge in the perfect words of Allah from the evil of what He has created.',
    reference: 'Sahih Muslim 2709',
    targetCount: 3,
  },
  {
    id: 'evening-bismillah',
    category: 'evening',
    title: 'Protection in Allah’s Name',
    arabic:
      'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    transliteration:
      'Bismillāhil-ladhī lā yaḍurru maʿas-mihi shayʾun fil-arḍi wa lā fis-samāʾi wa huwas-samīʿul-ʿalīm.',
    translation:
      'In the Name of Allah, with whose Name nothing on earth or in the heavens can cause harm.',
    reference: 'Abu Dawud 5088',
    targetCount: 3,
  },
  {
    id: 'evening-ikhlas',
    category: 'evening',
    title: 'Sūrah Al-Ikhlāṣ (112) — Evening',
    bismillah: true,
    arabic:
      'قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ',
    transliteration:
      'Qul huwallāhu aḥad. Allāhuṣ-ṣamad. Lam yalid wa lam yūlad. Wa lam yakul-lahu kufuwan aḥad.',
    translation:
      'Reciting Al-Ikhlāṣ, Al-Falaq, and An-Nās three times in the morning and evening suffices against everything (Abu Dawud 5082 · Tirmidhi 3575).',
    reference: 'Sūrah Al-Ikhlāṣ 112:1–4 · Abu Dawud 5082',
    targetCount: 3,
  },
  {
    id: 'evening-falaq',
    category: 'evening',
    title: 'Sūrah Al-Falaq (113) — Evening',
    bismillah: true,
    arabic:
      'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ ۝ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ',
    transliteration:
      'Qul aʿūdhu bi-rabbil-falaq. Min sharri mā khalaq. Wa min sharri ghāsiqin idhā waqab. Wa min sharrin-naffāthāti fil-ʿuqad. Wa min sharri ḥāsidin idhā ḥasad.',
    translation:
      'Say, I seek refuge in the Lord of daybreak from the evil of what He created, from the darkness when it settles, from the blowers in knots, and from the envier when he envies.',
    reference: 'Sūrah Al-Falaq 113:1–5 · Abu Dawud 5082',
    targetCount: 3,
  },
  {
    id: 'evening-nas',
    category: 'evening',
    title: 'Sūrah An-Nās (114) — Evening',
    bismillah: true,
    arabic:
      'قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ',
    transliteration:
      'Qul aʿūdhu bi-rabbin-nās. Malikin-nās. Ilāhin-nās. Min sharril-waswāsil-khannās. Alladhī yuwaswisu fī ṣudūrin-nās. Minal-jinnati wan-nās.',
    translation:
      'Say, I seek refuge in the Lord of mankind, the Sovereign of mankind, the God of mankind, from the evil of the retreating whisperer who whispers into the breasts of mankind, from among the jinn and mankind.',
    reference: 'Sūrah An-Nās 114:1–6 · Abu Dawud 5082',
    targetCount: 3,
  },
  {
    id: 'evening-salawat',
    category: 'evening',
    title: 'Ṣalawāt upon the Prophet ﷺ',
    arabic: 'اَللّٰهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ',
    transliteration: 'Allāhumma ṣalli wa sallim ʿalā nabiyyinā Muḥammad.',
    translation: 'O Allah, send peace and blessings upon our Prophet Muhammad ﷺ.',
    reference: 'At-Tabarani',
    targetCount: 10,
  },

  // =========================================================================
  // AFTER-PRAYER ADHKAR
  // =========================================================================
  {
    id: 'salah-istighfar',
    category: 'after-prayer',
    title: 'Istighfār (After Ṣalāh)',
    arabic: 'أَسْتَغْفِرُ اللَّهَ',
    transliteration: 'Astaghfirullāh.',
    translation: 'I seek the forgiveness of Allah.',
    reference: 'Sahih Muslim 591',
    targetCount: 3,
  },
  {
    id: 'salah-salam',
    category: 'after-prayer',
    title: 'Allāhumma Antas-Salām',
    arabic:
      'اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ',
    transliteration:
      'Allāhumma antas-salāmu wa minkas-salām, tabārakta yā dhal-jalāli wal-ikrām.',
    translation:
      'O Allah, You are Peace and from You comes peace. Blessed are You, O Possessor of majesty and honor.',
    reference: 'Sahih Muslim 591',
    targetCount: 1,
  },
  {
    id: 'salah-subhanallah',
    category: 'after-prayer',
    title: 'SubḥānAllāh',
    arabic: 'سُبْحَانَ اللَّهِ',
    transliteration: 'SubḥānAllāh',
    translation: 'Glory be to Allah.',
    reference: 'Sahih Muslim 597',
    targetCount: 33,
  },
  {
    id: 'salah-alhamdulillah',
    category: 'after-prayer',
    title: 'Alḥamdulillāh',
    arabic: 'الْحَمْدُ لِلَّهِ',
    transliteration: 'Alḥamdulillāh',
    translation: 'All praise is for Allah.',
    reference: 'Sahih Muslim 597',
    targetCount: 33,
  },
  {
    id: 'salah-allahu-akbar',
    category: 'after-prayer',
    title: 'Allāhu Akbar',
    arabic: 'اللَّهُ أَكْبَرُ',
    transliteration: 'Allāhu Akbar',
    translation: 'Allah is the Greatest.',
    reference: 'Sahih Muslim 597',
    targetCount: 33,
  },
  {
    id: 'salah-completion',
    category: 'after-prayer',
    title: 'Completing the Hundred',
    arabic:
      'لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
    transliteration:
      'Lā ilāha illallāhu waḥdahu lā sharīka lah, lahul-mulku wa lahul-ḥamdu wa huwa ʿalā kulli shayʾin qadīr.',
    translation:
      'None has the right to be worshipped except Allah alone, without partner. To Him belongs all sovereignty and praise.',
    reference: 'Sahih Muslim 597',
    targetCount: 1,
  },
  {
    id: 'salah-kursi',
    category: 'after-prayer',
    title: 'Āyat al-Kursī',
    arabic:
      'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
    transliteration: 'Allāhu lā ilāha illā huwal-ḥayyul-qayyūm…',
    translation:
      'Whoever recites Āyat al-Kursī after every obligatory prayer, nothing prevents them from entering Paradise except death.',
    reference: 'An-Nasa’i (Amal al-Yawm wal-Laylah)',
    targetCount: 1,
  },
  {
    id: 'salah-ikhlas',
    category: 'after-prayer',
    title: 'Sūrah Al-Ikhlāṣ (112)',
    bismillah: true,
    arabic:
      'قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ',
    transliteration:
      'Qul huwallāhu aḥad. Allāhuṣ-ṣamad. Lam yalid wa lam yūlad. Wa lam yakul-lahu kufuwan aḥad.',
    translation:
      'Say, He is Allah, the One. Allah, the Eternal Refuge. He neither begets nor is born, nor is there to Him any equivalent. (Recite once after Dhuhr, Asr, Isha; 3× after Fajr and Maghrib.)',
    reference: 'Sūrah Al-Ikhlāṣ 112:1–4 · Abu Dawud · Tirmidhi',
    targetCount: 1,
  },
  {
    id: 'salah-falaq',
    category: 'after-prayer',
    title: 'Sūrah Al-Falaq (113)',
    bismillah: true,
    arabic:
      'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ ۝ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ',
    transliteration:
      'Qul aʿūdhu bi-rabbil-falaq. Min sharri mā khalaq. Wa min sharri ghāsiqin idhā waqab. Wa min sharrin-naffāthāti fil-ʿuqad. Wa min sharri ḥāsidin idhā ḥasad.',
    translation:
      'Say, I seek refuge in the Lord of daybreak from the evil of what He created, from the darkness when it settles, from the blowers in knots, and from the envier when he envies.',
    reference: 'Sūrah Al-Falaq 113:1–5 · Abu Dawud · Tirmidhi',
    targetCount: 1,
  },
  {
    id: 'salah-nas',
    category: 'after-prayer',
    title: 'Sūrah An-Nās (114)',
    bismillah: true,
    arabic:
      'قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ',
    transliteration:
      'Qul aʿūdhu bi-rabbin-nās. Malikin-nās. Ilāhin-nās. Min sharril-waswāsil-khannās. Alladhī yuwaswisu fī ṣudūrin-nās. Minal-jinnati wan-nās.',
    translation:
      'Say, I seek refuge in the Lord of mankind, the Sovereign of mankind, the God of mankind, from the evil of the retreating whisperer who whispers into the breasts of mankind, from among the jinn and mankind.',
    reference: 'Sūrah An-Nās 114:1–6 · Abu Dawud · Tirmidhi',
    targetCount: 1,
  },

  // =========================================================================
  // BEFORE SLEEP ADHKAR (Integrated from Dhikr.md)
  // =========================================================================
  {
    id: 'sleep-kursi',
    category: 'bedtime',
    title: 'Āyat al-Kursī before Sleep',
    arabic:
      'اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
    transliteration: 'Allāhu lā ilāha illā huwal-ḥayyul-qayyūm…',
    translation:
      'A guardian from Allah remains with you and Shaytan will not come near you until morning.',
    reference: 'Sahih al-Bukhari 2311',
    targetCount: 1,
  },
  {
    id: 'sleep-amanar-rasul',
    category: 'bedtime',
    title: 'Āmanar-Rasūl (Sūrah Al-Baqarah 2:285–286)',
    arabic:
      'آمَنَ الرَّسُولُ بِمَا أُنزِلَ إِلَيْهِ مِن رَّبِّهِ وَالْمُؤْمِنُونَ ۚ كُلٌّ آمَنَ بِاللَّهِ وَمَلَائِكَتِهِ وَكُتُبِهِ وَرُسُلِهِ لَا نُفَرِّقُ بَيْنَ أَحَدٍ مِّن رُّسُلِهِ ۚ وَقَالُوا سَمِعْنَا وَأَطَعْنَا ۖ غُفْرَانَكَ رَبَّنَا وَإِلَيْكَ الْمَصِيرُ ۝ لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا ۚ لَهَا مَا كَسَبَتْ وَعَلَيْهَا مَا اكْتَسَبَتْ ۗ رَبَّنَا لَا تُؤَاخِذْنَا إِن نَّسِينَا أَوْ أَخْطَأْنَا ۚ رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَا إِصْرًا كَمَا حَمَلْتَهُ عَلَى الَّذِينَ مِن قَبْلِنَا ۚ رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهِ ۖ وَاعْفُ عَنَّا وَاغْفِرْ لَنَا وَارْحَمْنَا ۚ أَنتَ مَوْلَانَا فَانصُرْنَا عَلَى الْقَوْمِ الْكَافِرِينَ',
    transliteration: 'Āmanar-rasūlu bimā unzila ilayhi mir-rabbihi wal-muʾminūn…',
    translation:
      'Whoever recites the last two verses of Sūrah Al-Baqarah at night, they will suffice for him.',
    reference: 'Sahih al-Bukhari 5009 · Sahih Muslim 807',
    targetCount: 1,
  },
  {
    id: 'sleep-ikhlas',
    category: 'bedtime',
    title: 'Sūrah Al-Ikhlāṣ (112) — Before Sleep',
    bismillah: true,
    arabic:
      'قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ',
    transliteration:
      'Qul huwallāhu aḥad. Allāhuṣ-ṣamad. Lam yalid wa lam yūlad. Wa lam yakul-lahu kufuwan aḥad.',
    translation:
      'Cup your palms, blow gently, recite Al-Ikhlāṣ, Al-Falaq, and An-Nās, and wipe over your head, face, and body three times (Sahih al-Bukhari 5017).',
    reference: 'Sūrah Al-Ikhlāṣ 112:1–4 · Sahih al-Bukhari 5017',
    targetCount: 3,
  },
  {
    id: 'sleep-falaq',
    category: 'bedtime',
    title: 'Sūrah Al-Falaq (113) — Before Sleep',
    bismillah: true,
    arabic:
      'قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ ۝ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ',
    transliteration:
      'Qul aʿūdhu bi-rabbil-falaq. Min sharri mā khalaq. Wa min sharri ghāsiqin idhā waqab. Wa min sharrin-naffāthāti fil-ʿuqad. Wa min sharri ḥāsidin idhā ḥasad.',
    translation:
      'Say, I seek refuge in the Lord of daybreak from the evil of what He created, from the darkness when it settles, from the blowers in knots, and from the envier when he envies.',
    reference: 'Sūrah Al-Falaq 113:1–5 · Sahih al-Bukhari 5017',
    targetCount: 3,
  },
  {
    id: 'sleep-nas',
    category: 'bedtime',
    title: 'Sūrah An-Nās (114) — Before Sleep',
    bismillah: true,
    arabic:
      'قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ',
    transliteration:
      'Qul aʿūdhu bi-rabbin-nās. Malikin-nās. Ilāhin-nās. Min sharril-waswāsil-khannās. Alladhī yuwaswisu fī ṣudūrin-nās. Minal-jinnati wan-nās.',
    translation:
      'Say, I seek refuge in the Lord of mankind, the Sovereign of mankind, the God of mankind, from the evil of the retreating whisperer who whispers into the breasts of mankind, from among the jinn and mankind.',
    reference: 'Sūrah An-Nās 114:1–6 · Sahih al-Bukhari 5017',
    targetCount: 3,
  },
  {
    id: 'sleep-fear-protection',
    category: 'bedtime',
    title: 'Protection from Fear & Nightmares',
    arabic:
      'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّةِ مِنْ غَضَبِهِ وَعِقَابِهِ، وَمِنْ شَرِّ عِبَادِهِ، وَمِنْ هَمَزَاتِ الشَّيَاطِينِ وَأَنْ يَحْضُرُونِ',
    transliteration:
      'Aʿūdhu bi-kalimātillāhit-tāmmāti min ghaḍabihi wa ʿiqābihi, wa min sharri ʿibādihi, wa min hamazātish-shayāṭīni wa an yaḥḍurūn.',
    translation:
      'I seek refuge in the perfect words of Allah from His anger and punishment, from the evil of His servants, and from the whisperings of devils and their presence.',
    reference: 'Abu Dawud 3893 · Tirmidhi 3528',
    targetCount: 1,
  },

  // =========================================================================
  // DAILY SUNNAH PROTECTION HABITS (Integrated from Dhikr.md)
  // =========================================================================
  {
    id: 'habit-quran',
    category: 'sunnah-habits',
    title: 'Recite Quran Daily',
    arabic: 'وَنُنَزِّلُ مِنَ الْقُرْآنِ مَا هُوَ شِفَاءٌ وَرَحْمَةٌ لِّلْمُؤْمِنِينَ',
    transliteration: 'Wa nunazzilu minal-Qurʾāni mā huwa shifāʾun wa raḥmatul-lil-muʾminīn.',
    translation: 'And We send down of the Quran that which is healing and mercy for the believers.',
    reference: 'Sūrah Al-Isrāʾ 17:82',
    targetCount: 1,
  },
  {
    id: 'habit-bismillah',
    category: 'sunnah-habits',
    title: 'Say Bismillāh in Daily Actions',
    arabic: 'بِسْمِ اللَّهِ',
    transliteration: 'Bismillāh when closing doors, covering vessels, and changing clothes.',
    translation:
      'Closing doors and covering vessels while mentioning Allah’s Name protects the home and serves as a screen.',
    reference: 'Sahih al-Bukhari · Sahih Muslim · Tirmidhi',
    targetCount: 1,
  },
  {
    id: 'habit-barakah',
    category: 'sunnah-habits',
    title: 'Pray for Barakah When Admiring Blessings',
    arabic: 'اللَّهُمَّ بَارِكْ',
    transliteration: 'Allāhumma bārik (May Allah bless it).',
    translation:
      'Whenever you see something pleasing in yourself, your family, or others, pray for blessings to protect against the evil eye.',
    reference: 'Muwatta · Musnad Ahmad · Ibn Majah',
    targetCount: 1,
  },
  {
    id: 'habit-salam',
    category: 'sunnah-habits',
    title: 'Say Salām When Entering Home',
    arabic: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ',
    transliteration: 'As-salāmu ʿalaykum wa raḥmatullāhi wa barakātuh.',
    translation:
      'Greeting your household with Salām when entering brings barakah (blessing) to you and your family.',
    reference: 'Sūrah An-Nūr 24:61 · Tirmidhi 2698',
    targetCount: 1,
  },
]

export const KHATAM_DUA = {
  title: 'Duʿāʾ Khatm al-Qurʾān',
  arabic:
    'اللَّهُمَّ ارْحَمْنِي بِالْقُرْآنِ وَاجْعَلْهُ لِي إِمَامًا وَنُورًا وَهُدًى وَرَحْمَةً، اللَّهُمَّ ذَكِّرْنِي مِنْهُ مَا نَسِيتُ وَعَلِّمْنِي مِنْهُ مَا جَهِلْتُ وَارْزُقْنِي تِلَاوَتَهُ آنَاءَ اللَّيْلِ وَأَطْرَافَ النَّهَارِ وَاجْعَلْهُ لِي حُجَّةً يَا رَبَّ الْعَالَمِينَ',
  transliteration:
    'Allāhummar-ḥamnī bil-Qurʾān, wajʿalhu lī imāman wa nūran wa hudan wa raḥmah. Allāhumma dhakkirnī minhu mā nasīt, wa ʿallimnī minhu mā jahilt, warzuqnī tilāwatahu ānāʾal-layli wa aṭrāfan-nahār, wajʿalhu lī ḥujjatan yā Rabbal-ʿālamīn.',
  translation:
    'O Allah, have mercy on me through the Quran and make it for me a guide, a light, guidance, and mercy. O Allah, remind me of what I have forgotten from it, teach me what I am ignorant of, grant me its recitation throughout the hours of the night and ends of the day, and make it a proof for me, O Lord of all the worlds.',
}
