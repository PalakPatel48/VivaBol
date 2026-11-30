

import re
import unicodedata


ALIASES = {
    # MACHINE LEARNING
    "branch of artificial intelligence": [
        "branch of ai", "part of ai", "machine learning is a branch of ai",
        "ai ni branch chhe", "ai no part chhe",
        "machine learning ai no part chhe",
        "machine learning ai ni branch chhe",
        "એઆઈની શાખા", "કૃત્રિમ બુદ્ધિમત્તાની શાખા",
        "એઆઈની બ્રાન્ચ છે", "એઆઈનો ભાગ છે",
        "कृत्रिम बुद्धिमत्ता की शाखा"
    ],
    "learns from data": [
        "learn from data", "learns using data", "data mathi learn kare",
        "data thi shikhe", "data mathi shikhe chhe",
        "data se seekhta hai",
        "ડેટામાંથી શીખે છે", "ડેટા પરથી શીખે છે",
        "ડેટા માંથી શીખે છે", "डेटा से सीखता है"
    ],
    "finds patterns": [
        "find patterns", "identify patterns", "identifies patterns",
        "recognizes patterns", "recognises patterns",
        "patterns identify kare", "pattern olakhe chhe",
        "પેટર્ન ઓળખે છે", "ડેટામાં પેટર્ન શોધે છે",
        "ડેટામાં રહેલી પેટર્ન ઓળખે છે",
        "डेटा में पैटर्न पहचानता है"
    ],
    "makes predictions": [
    "make predictions", "prediction", "predicts outcomes",
    "prediction kare", "predictions kare chhe",
    "future output predict kare",
    "aagahi kare chhe", "anumaan kare chhe",
    "આગાહી કરે છે", "અનુમાન કરે છે",
    "પ્રિડિક્શન કરે છે", "પ્રિડિક્શન્સ કરે છે",
    "ભવિષ્યનું અનુમાન કરે છે",
    "भविष्यवाणी करता है"
],
    "uses labelled data": [
        "uses labeled data", "labelled data use kare",
        "uses data with labels", "લેબલવાળો ડેટા",
        "લેબલવાળા ડેટાનો ઉપયોગ કરે છે", "लेबल वाला डेटा"
    ],
    "input and correct output": [
        "input with correct output", "input and output are provided",
        "input sathe sacho output", "input ane correct output aapela hoy chhe",
        "ઇનપુટ અને સાચું આઉટપુટ",
        "ઇનપુટ સાથે સાચું આઉટપુટ આપવામાં આવે છે",
        "इनपुट और सही आउटपुट"
    ],
    "learns from examples": [
        "learn from examples", "examples mathi learn kare",
        "examples mathi learn kari", "ઉદાહરણોમાંથી શીખે છે",
        "उदाहरणों से सीखता है"
    ],
    "predicts new outputs": [
        "predict new outputs", "predicts outputs for new data",
        "predict output on new data", "new data par prediction",
        "new data par output predict kare", "નવા ડેટાનું આઉટપુટ",
        "નવા ડેટા માટે આઉટપુટની આગાહી કરે છે",
        "नए डेटा का अनुमान"
    ],
    "uses unlabelled data": [
        "uses unlabeled data", "without labels", "data without labels",
        "label vagar no data", "લેબલ વગરનો ડેટા",
        "લેબલ વગરના ડેટાનો ઉપયોગ કરે છે",
        "बिना लेबल वाला डेटा"
    ],
    "no correct output is given": [
        "no correct output", "without correct output",
        "no target output", "output aapelu nathi",
        "સાચું આઉટપુટ આપેલું નથી",
        "કોઈ સાચું આઉટપુટ આપવામાં આવતું નથી",
        "सही आउटपुट नहीं दिया जाता"
    ],
    "groups similar data": [
        "group similar data", "groups together similar data",
        "similar data together", "same type na data group kare",
        "સમાન ડેટાનું જૂથ", "સમાન ડેટાને એક જૂથમાં મૂકે છે",
        "समान डेटा का समूह"
    ],
    "clustering": [
        "cluster", "clustering", "ડેટાનું જૂથ બનાવવું",
        "ક્લસ્ટરિંગ", "डेटा का समूह बनाना"
    ],
    "supervised learning technique": [
        "supervised learning", "supervised technique",
        "સુપરવાઇઝ્ડ લર્નિંગ", "સુપરવાઇઝ્ડ શીખવાની પદ્ધતિ",
        "सुपरवाइज्ड लर्निंग"
    ],
    "predicts categories": [
        "predict categories", "predicts classes", "classifies data",
        "category predict kare", "વર્ગ નક્કી કરે છે",
        "ડેટાને અલગ અલગ વર્ગમાં વહેંચે છે",
        "श्रेणी बताता है"
    ],
    "assigns class labels": [
        "assign class labels", "assigns labels to classes",
        "gives class labels", "assigns categories",
        "class label assign kare", "વર્ગનું લેબલ આપે છે",
        "વર્ગના લેબલ સોંપે છે", "क्लास लेबल देता है"
    ],
    "accuracy measures all correct predictions": [
        "all correct predictions", "overall correct predictions",
        "correct predictions out of total predictions",
        "બધી સાચી આગાહીઓ", "કુલ આગાહીઓમાંથી સાચી આગાહીઓ",
        "सभी सही अनुमान"
    ],
    "precision measures correct positive predictions": [
        "correct positive predictions",
        "positive predictions that are correct",
        "positive prediction ma ketla correct",
        "સાચી પોઝિટિવ આગાહીઓ",
        "કરેલી પોઝિટિવ આગાહીઓમાંથી કેટલી સાચી છે"
    ],
    "true positives": [
        "true positive", "correctly predicted positive",
        "સાચા પોઝિટિવ", "સાચા પોઝિટિવ પરિણામો",
        "सही पॉजिटिव"
    ],
    "false positives": [
        "false positive", "incorrectly predicted positive",
        "ખોટા પોઝિટિવ", "ખોટા પોઝિટિવ પરિણામો",
        "गलत पॉजिटिव"
    ],

    # ARTIFICIAL INTELLIGENCE
    "branch of computer science": [
        "computer science ni branch", "part of computer science",
        "કમ્પ્યુટર સાયન્સની શાખા", "कंप्यूटर साइंस की शाखा"
    ],
    "machines perform intelligent tasks": [
        "machines perform tasks", "machines do intelligent tasks",
        "machines perform smart tasks", "machine intelligent kaam kare",
        "મશીન બુદ્ધિશાળી કામ કરે છે", "मशीन बुद्धिमान काम करती है"
    ],
    "learning": [
        "learn", "શીખવું", "सीखना"
    ],
    "problem solving": [
        "solve problems", "problems solve kare",
        "સમસ્યાઓ ઉકેલવી", "समस्या हल करना"
    ],
    "decision making": [
        "make decisions", "decide kare",
        "નિર્ણય લેવું", "फैसले लेना"
    ],
    "narrow ai": [
        "weak ai", "narrow artificial intelligence",
        "નારો એઆઈ", "नैरो एआई"
    ],
    "general ai": [
        "strong ai", "general artificial intelligence",
        "જનરલ એઆઈ", "जनरल एआई"
    ],
    "specific tasks": [
        "particular tasks", "one specific task",
        "limited tasks", "ચોક્કસ કામ", "विशेष काम"
    ],
    "human level intelligence": [
        "intelligence like humans", "human like intelligence",
        "intelligence at human level", "human jevi intelligence",
        "માનવ જેવી બુદ્ધિ", "इंसान जैसी बुद्धिमत्ता"
    ],
    "computer model inspired by human brain": [
        "model inspired by human brain", "brain inspired model",
        "human brain jevu model", "માનવ મગજથી પ્રેરિત મોડેલ",
        "मानव मस्तिष्क से प्रेरित मॉडल"
    ],
    "connected artificial neurons": [
        "connected neurons", "artificial neurons connected",
        "artificial neurons connected to each other",
        "network of artificial neurons",
        "જોડાયેલા કૃત્રિમ ન્યુરોન", "जुड़े हुए कृत्रिम न्यूरॉन"
    ],
    "input layer": [
        "input layers", "ઇનપુટ લેયર", "इनपुट लेयर"
    ],
    "hidden layer": [
        "hidden layers", "હિડન લેયર", "हिडन लेयर"
    ],
    "output layer": [
        "output layers", "આઉટપુટ લેયર", "आउटपुट लेयर"
    ],
    "weights and biases": [
        "weight and bias", "weights update kare",
        "વેઇટ્સ અને બાયસ", "वेट्स और बायस"
    ],
    "branch of ai": [
        "part of ai", "ai ni branch",
        "એઆઈની શાખા", "એઆઈની બ્રાન્ચ",
        "एआई की शाखा"
    ],
    "understands human language": [
        "understand human language", "process human language",
        "human language samje", "માનવ ભાષા સમજે છે",
        "मानव भाषा समझता है"
    ],
    "text and speech": [
        "text or speech", "text and voice",
        "written text and spoken language",
        "લખાણ અને અવાજ", "टेक्स्ट और आवाज"
    ],
    "language translation": [
        "translate languages", "translates text",
        "translates one language into another",
        "language ne translate kare", "ભાષાનો અનુવાદ",
        "भाषा का अनुवाद"
    ],
    "understands images and videos": [
        "understand images", "analyse images", "analyze images",
        "understand videos", "analyses images and videos",
        "ચિત્રો અને વીડિયો સમજે છે", "तस्वीरें और वीडियो समझता है"
    ],
    "object detection": [
        "detect objects", "detects objects",
        "identifies objects in images", "objects identify kare",
        "વસ્તુઓ શોધવી", "वस्तुओं की पहचान"
    ],
    "image recognition": [
        "recognise images", "recognize images", "identifies images",
        "identify images", "face recognition",
        "ઇમેજ ઓળખવી", "तस्वीर पहचानना"
    ],

    # CYBERSECURITY
    "protects computers and networks": [
        "protect computers and networks",
        "computer and network security",
        "computer ane network protect kare",
        "કમ્પ્યુટર અને નેટવર્કનું રક્ષણ",
        "कंप्यूटर और नेटवर्क की सुरक्षा"
    ],
    "protects data": [
        "protect data", "data protection", "data ni security",
        "ડેટાનું રક્ષણ", "डेटा की सुरक्षा"
    ],
    "prevents cyber attacks": [
        "prevent cyber attacks", "stop cyber attacks",
        "protects against cyber attacks", "cyber attack thi bachave",
        "સાયબર હુમલા અટકાવે છે", "साइबर हमले रोकता है"
    ],
    "confidentiality": [
        "keep data secret", "data privacy", "privacy",
        "ગોપનીયતા", "जानकारी गोपनीय रखना"
    ],
    "integrity": [
        "data remains accurate", "data unchanged",
        "maintains data accuracy", "ડેટાની અખંડિતતા",
        "डेटा की शुद्धता"
    ],
    "availability": [
        "system available", "data accessible",
        "systems remain accessible", "સિસ્ટમ ઉપલબ્ધ રહે",
        "डेटा उपलब्ध रहना"
    ],
    "phishing": [
        "fake email", "fake message", "fake link",
        "fraudulent message", "ખોટા મેસેજથી છેતરવું",
        "फर्जी संदेश"
    ],
    "malware": [
        "malicious software", "harmful software",
        "હાનિકારક સોફ્ટવેર", "हानिकारक सॉफ्टवेयर"
    ],
    "ransomware": [
        "locks files and demands money",
        "files encrypt kari paisa mange",
        "ફાઇલો લોક કરીને પૈસા માંગે",
        "फाइल लॉक करके पैसे मांगता है"
    ],
    "denial of service": [
        "dos attack", "denial of service attack",
        "service unavailable", "server overload",
        "સેવા બંધ કરવી"
    ],
    "unauthorised access": [
        "unauthorized access", "access without permission",
        "without permission access", "permission vagar access",
        "પરવાનગી વગર પ્રવેશ", "बिना अनुमति प्रवेश"
    ],
    "use strong passwords": [
        "strong password", "complex password",
        "મજબૂત પાસવર્ડ", "मजबूत पासवर्ड"
    ],
    "enable two factor authentication": [
        "enable 2fa", "two factor authentication",
        "two-factor authentication", "two step verification",
        "two-step verification", "બે તબક્કાની ચકાસણી",
        "दो चरणों में सत्यापन"
    ],
    "update software regularly": [
        "regular software updates", "update software",
        "software regularly update kare",
        "keep software updated", "સોફ્ટવેર નિયમિત અપડેટ"
    ],
    "use antivirus software": [
        "use antivirus", "install antivirus",
        "antivirus program", "એન્ટિવાયરસ વાપરવું",
        "एंटीवायरस इस्तेमाल करना"
    ],
    "avoid suspicious links": [
        "avoid unknown links", "do not click suspicious links",
        "avoid unsafe links", "unknown link par click na kare",
        "શંકાસ્પદ લિંક પર ક્લિક ન કરવું"
    ],
    "backup important data": [
        "backup data", "take data backup",
        "important data save kare", "regular data backup",
        "મહત્વપૂર્ણ ડેટાનો બેકઅપ"
    ],
    "converts readable data into unreadable form": [
        "readable data into unreadable data",
        "converts plain text into cipher text",
        "converts plaintext into ciphertext",
        "data ne unreadable banave",
        "વાંચી શકાય તેવા ડેટાને ન વાંચી શકાય તેવો બનાવે"
    ],
    "uses an encryption key": [
        "encryption key", "key used for encryption",
        "key thi encrypt kare", "એન્ક્રિપ્શન કી વાપરે"
    ],
    "protects sensitive information": [
        "protect sensitive data", "keeps private information safe",
        "sensitive data protect kare",
        "સંવેદનશીલ માહિતીનું રક્ષણ"
    ],
    "decryption restores readable data": [
        "decrypts data", "converts back to readable form",
        "decryption converts data back",
        "data ne readable banave",
        "ડેટાને ફરી વાંચી શકાય તેવો બનાવે"
    ],
    "two verification steps": [
        "two different steps", "two step verification",
        "two different verification factors",
        "two authentication factors",
        "be verification step", "બે ચકાસણીના પગલાં"
    ],
    "confirms user identity": [
        "verify user identity", "checks who the user is",
        "user ni identity confirm kare",
        "વપરાશકર્તાની ઓળખ ચકાસે"
    ],
    "password": [
        "પાસવર્ડ", "पासवर्ड"
    ],
    "additional verification": [
        "extra verification", "one time password", "otp",
        "extra security check", "વધારાની ચકાસણી",
        "अतिरिक्त सत्यापन"
    ],
    "improves account security": [
        "makes account more secure", "protects account better",
        "increases account security", "adds an extra layer of security",
        "account ne secure banave", "એકાઉન્ટની સુરક્ષા વધારે"
    ],
}


def normalize(text: str) -> str:
    text = unicodedata.normalize("NFKC", text).lower()
    text = re.sub(r"[^\w\s]", " ", text)
    return " ".join(text.split())


def matches(answer: str, phrase: str) -> bool:
    phrase = normalize(phrase)

    if not phrase:
        return False

    if phrase.isascii():
        return re.search(
            r"(?<!\w)" + re.escape(phrase) + r"(?!\w)",
            answer
        ) is not None

    return phrase in answer


def formula_matches(answer: str, concept: str) -> bool:
    compact = re.sub(r"\s+", "", answer.lower())

    if concept == "accuracy formula":
        return bool(re.search(
            r"\(?tp\+tn\)?/\(?tp\+tn\+fp\+fn\)?",
            compact
        ))

    if concept == "precision formula":
        return bool(re.search(
            r"\(?tp\)?/\(?tp\+fp\)?",
            compact
        ))

    return False


def evaluate_answer(
    answer: str,
    key_concepts: list[str],
    question_id: str = ""
) -> dict:
    if not isinstance(answer, str) or not answer.strip():
        return {
            "score": 0,
            "matched_concepts": [],
            "missing_concepts": key_concepts,
            "feedback": "Please provide an answer."
        }

    cleaned = normalize(answer)
    matched = []
    missing = []

    for concept in key_concepts:
        concept_key = concept.lower().strip()

        if concept_key in {"accuracy formula", "precision formula"}:
            found = formula_matches(answer, concept_key)
        else:
            phrases = [concept] + ALIASES.get(concept_key, [])
            found = any(
                matches(cleaned, phrase)
                for phrase in phrases
            )

        if found:
            matched.append(concept)
        else:
            missing.append(concept)

    total = len(key_concepts)
    score = round(len(matched) / total * 100) if total else 0

    if not total:
        feedback = "No evaluation concepts configured."
    elif not missing:
        feedback = "Excellent! All key concepts covered."
    elif score >= 70:
        feedback = "Good answer. Review: " + ", ".join(missing)
    elif score >= 40:
        feedback = "Partially correct. Review: " + ", ".join(missing)
    else:
        feedback = "Keep practising. Start with: " + ", ".join(missing)

    return {
        "score": score,
        "matched_concepts": matched,
        "missing_concepts": missing,
        "feedback": feedback
    }
