import Foundation

public enum AdhkarCatalog {
    public static let khatamDuaTitle = "Duʿāʾ Khatm al-Qurʾān"
    public static let khatamDuaArabic =
        "اللَّهُمَّ ارْحَمْنِي بِالْقُرْآنِ وَاجْعَلْهُ لِي إِمَامًا وَنُورًا وَهُدًى وَرَحْمَةً، اللَّهُمَّ ذَكِّرْنِي مِنْهُ مَا نَسِيتُ وَعَلِّمْنِي مِنْهُ مَا جَهِلْتُ وَارْزُقْنِي تِلَاوَتَهُ آنَاءَ اللَّيْلِ وَأَطْرَافَ النَّهَارِ وَاجْعَلْهُ لِي حُجَّةً يَا رَبَّ الْعَالَمِينَ"
    public static let khatamDuaTranslation =
        "O Allah, have mercy on me through the Quran and make it for me a guide, a light, guidance, and mercy. Remind me of what I have forgotten from it, teach me what I am ignorant of, grant me its recitation throughout the night and day, and make it a proof for me, O Lord of all the worlds."

    public static let items: [DhikrItem] = [
        DhikrItem(
            id: "morning-opening-nimah",
            category: .morning,
            title: "Opening Morning Duʿāʾ",
            bismillah: false,
            arabic: "اَللّٰهُمَّ إِنِّي أَصْبَحْتُ مِنْكَ فِي نِعْمَةٍ وَعَافِيَةٍ وَسِتْرٍ، فَأَتِمَّ عَلَيَّ نِعْمَتَكَ وَعَافِيَتَكَ وَسِتْرَكَ فِي الدُّنْيَا وَالْآخِرَةِ",
            transliteration: "Allāhumma innī aṣbaḥtu minka fī niʿmatin wa ʿāfiyatin wa sitr…",
            translation: "O Allah, I have entered the morning in blessing, well-being, and concealment from You; complete them upon me in this world and the Hereafter.",
            reference: "Ibn as-Sunni",
            targetCount: 1
        ),
        DhikrItem(
            id: "morning-kursi",
            category: .morning,
            title: "Āyat al-Kursī",
            bismillah: false,
            arabic: "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ",
            transliteration: "Allāhu lā ilāha illā huwal-ḥayyul-qayyūm…",
            translation: "Whoever recites it in the morning is protected until the evening.",
            reference: "Al-Baqarah 2:255",
            targetCount: 1
        ),
        DhikrItem(
            id: "morning-sayyid-istighfar",
            category: .morning,
            title: "Sayyid al-Istighfār",
            bismillah: false,
            arabic: "اَللّٰهُمَّ أَنْتَ رَبِّي لَا إِلٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي، فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ",
            transliteration: "Allāhumma anta rabbī lā ilāha illā ant…",
            translation: "O Allah, You are my Lord, none has the right to be worshipped except You. Forgive me.",
            reference: "Sahih al-Bukhari 6306",
            targetCount: 1
        ),
        DhikrItem(
            id: "morning-tahlil-100",
            category: .morning,
            title: "100× Tahlīl (Daily Shield)",
            bismillah: false,
            arabic: "لَا إِلٰهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
            transliteration: "Lā ilāha illallāhu waḥdahu lā sharīka lah…",
            translation: "Reciting 100 times grants the reward of freeing ten slaves, 100 good deeds, 100 sins erased, and protection from Shaytan until evening.",
            reference: "Sahih al-Bukhari 6403 · Sahih Muslim 2691",
            targetCount: 100
        ),
        DhikrItem(
            id: "evening-amsayna",
            category: .evening,
            title: "Entering the Evening (Amsaynā)",
            bismillah: false,
            arabic: "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ",
            transliteration: "Amsaynā wa amsal-mulku lillāh…",
            translation: "We have reached the evening and all sovereignty belongs to Allah.",
            reference: "Sahih Muslim 2723",
            targetCount: 1
        ),
        DhikrItem(
            id: "evening-kalimat",
            category: .evening,
            title: "Refuge in Allah’s Perfect Words",
            bismillah: false,
            arabic: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ",
            transliteration: "Aʿūdhu bi-kalimātillāhit-tāmmāti min sharri mā khalaq.",
            translation: "I seek refuge in the perfect words of Allah from the evil of what He has created.",
            reference: "Sahih Muslim 2709",
            targetCount: 3
        ),
        DhikrItem(
            id: "salah-istighfar",
            category: .afterPrayer,
            title: "Istighfār (After Ṣalāh)",
            bismillah: false,
            arabic: "أَسْتَغْفِرُ اللَّهَ",
            transliteration: "Astaghfirullāh.",
            translation: "I seek the forgiveness of Allah.",
            reference: "Sahih Muslim 591",
            targetCount: 3
        ),
        DhikrItem(
            id: "salah-salam",
            category: .afterPrayer,
            title: "Allāhumma Antas-Salām",
            bismillah: false,
            arabic: "اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ",
            transliteration: "Allāhumma antas-salāmu wa minkas-salām…",
            translation: "O Allah, You are Peace and from You comes peace.",
            reference: "Sahih Muslim 591",
            targetCount: 1
        ),
        DhikrItem(
            id: "salah-subhanallah",
            category: .afterPrayer,
            title: "SubḥānAllāh",
            bismillah: false,
            arabic: "سُبْحَانَ اللَّهِ",
            transliteration: "SubḥānAllāh",
            translation: "Glory be to Allah.",
            reference: "Sahih Muslim 597",
            targetCount: 33
        ),
        DhikrItem(
            id: "salah-alhamdulillah",
            category: .afterPrayer,
            title: "Alḥamdulillāh",
            bismillah: false,
            arabic: "الْحَمْدُ لِلَّهِ",
            transliteration: "Alḥamdulillāh",
            translation: "All praise is for Allah.",
            reference: "Sahih Muslim 597",
            targetCount: 33
        ),
        DhikrItem(
            id: "salah-allahu-akbar",
            category: .afterPrayer,
            title: "Allāhu Akbar",
            bismillah: false,
            arabic: "اللَّهُ أَكْبَرُ",
            transliteration: "Allāhu Akbar",
            translation: "Allah is the Greatest.",
            reference: "Sahih Muslim 597",
            targetCount: 33
        ),
        DhikrItem(
            id: "salah-ikhlas",
            category: .afterPrayer,
            title: "Sūrah Al-Ikhlāṣ (112)",
            bismillah: true,
            arabic: "قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ",
            transliteration: "Qul huwallāhu aḥad…",
            translation: "Say, He is Allah, the One. Allah, the Eternal Refuge.",
            reference: "Sūrah Al-Ikhlāṣ 112:1–4",
            targetCount: 1
        ),
        DhikrItem(
            id: "salah-falaq",
            category: .afterPrayer,
            title: "Sūrah Al-Falaq (113)",
            bismillah: true,
            arabic: "قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ۝ مِن شَرِّ مَا خَلَقَ ۝ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ۝ وَمِن شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ ۝ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ",
            transliteration: "Qul aʿūdhu bi-rabbil-falaq…",
            translation: "Say, I seek refuge in the Lord of daybreak.",
            reference: "Sūrah Al-Falaq 113:1–5",
            targetCount: 1
        ),
        DhikrItem(
            id: "salah-nas",
            category: .afterPrayer,
            title: "Sūrah An-Nās (114)",
            bismillah: true,
            arabic: "قُلْ أَعُوذُ بِرَبِّ النَّاسِ ۝ مَلِكِ النَّاسِ ۝ إِلَٰهِ النَّاسِ ۝ مِن شَرِّ الْوَسْوَاسِ الْخَنَّاسِ ۝ الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ ۝ مِنَ الْجِنَّةِ وَالنَّاسِ",
            transliteration: "Qul aʿūdhu bi-rabbin-nās…",
            translation: "Say, I seek refuge in the Lord of mankind.",
            reference: "Sūrah An-Nās 114:1–6",
            targetCount: 1
        ),
        DhikrItem(
            id: "sleep-kursi",
            category: .bedtime,
            title: "Āyat al-Kursī before Sleep",
            bismillah: false,
            arabic: "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ…",
            transliteration: "Allāhu lā ilāha illā huwal-ḥayyul-qayyūm…",
            translation: "A guardian from Allah remains with you until morning.",
            reference: "Sahih al-Bukhari 2311",
            targetCount: 1
        ),
        DhikrItem(
            id: "habit-salam",
            category: .sunnahHabits,
            title: "Say Salām When Entering Home",
            bismillah: false,
            arabic: "السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ",
            transliteration: "As-salāmu ʿalaykum wa raḥmatullāhi wa barakātuh.",
            translation: "Greeting your household with Salām brings barakah to you and your family.",
            reference: "Sūrah An-Nūr 24:61 · Tirmidhi 2698",
            targetCount: 1
        ),
    ]
}
