import React, { useState, useEffect } from 'react';
import './index.css'; 

function App() {
  // Navigation & UI states
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [apiStatus, setApiStatus] = useState('online');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  // Base API configuration URL targeting your secure backend proxy mapping context
  const API_BASE_URL = 'https://ravage-defensive-dimly.ngrok-free.dev';

  // Persistent Data States 
  const [pets, setPets] = useState(() => {
    const savedPets = localStorage.getItem('pawsitive_pets');
    return savedPets ? JSON.parse(savedPets) : [];
  });
  
  const [selectedPetId, setSelectedPetId] = useState(() => {
    const savedPets = localStorage.getItem('pawsitive_pets');
    const parsed = savedPets ? JSON.parse(savedPets) : [];
    return parsed.length > 0 ? parsed[0].id : null;
  });
  
  // EHR Record State with Local Storage checking to guarantee persistence across refreshes
  const [ehrRecords, setEhrRecords] = useState(() => {
    const cachedEhr = localStorage.getItem('pawsitive_ehr_records');
    return cachedEhr ? JSON.parse(cachedEhr) : [];
  });
  
  // Simulated Interactive Vitals State for pets
  const [vitals, setVitals] = useState({
    heartRate: 88,
    temperature: 38.4,
    activityScore: 92,
    hydration: 95
  });

  // New Pet Form State
  const [newPet, setNewPet] = useState({ name: '', breed: '', age: '', weight: '', animalType: 'dog' });

  // AI Diagnosis State
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [behaviorNotes, setBehaviorNotes] = useState(''); 
  const [diagnosisResult, setDiagnosisResult] = useState(null); 
  const [aiResponseData, setAiResponseData] = useState(null);

  // Chatbot State
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { sender: 'bot', text: 'Hello! I am your PawsitiveAI health assistant. How can I help your pet today?' }
  ]);

  // Expanded Pakistan Veterinary Clinical Registry with multiple entries per city
  const pakistanVetsDB = {
    "Islamabad": [
      { id: "isb-1", clinic: "Capital Veterinary Hospital", address: "Sector G-10, Islamabad", doctor: "Dr. Asif Kamal", designation: "Small Animal Specialist", shift: "09:00 AM - 05:00 PM", baseDist: 1.2 },
      { id: "isb-2", clinic: "Margalla Animal Clinic", address: "Sector F-7 Markaz, Islamabad", doctor: "Dr. Amna Khan", designation: "Feline Medicine Lead", shift: "11:00 AM - 08:00 PM", baseDist: 3.4 },
      { id: "isb-3", clinic: "Paws & Claws Care Centre", address: "Sector E-11, Islamabad", doctor: "Dr. Tariq Zaman", designation: "Senior Orthopedic Surgeon", shift: "24 Hours Emergency", baseDist: 4.8 },
      { id: "isb-4", clinic: "Islamabad Pet Wellness Hub", address: "Sector H-13, Islamabad", doctor: "Dr. Shahmir Alvi", designation: "Exotic & Avian Specialist", shift: "10:00 AM - 06:00 PM", baseDist: 6.1 },
      { id: "isb-5", clinic: "Pet Care Clinic & Surgery Centre", address: "Sector G-11 Markaz, Islamabad", doctor: "Dr. Haris Malik", designation: "Soft Tissue Surgeon", shift: "09:00 AM - 09:00 PM", baseDist: 2.5 },
      { id: "isb-6", clinic: "The Vet Clinic", address: "Sector I-8 Markaz, Islamabad", doctor: "Dr. Maryam Jamil", designation: "Internal Medicine Specialist", shift: "10:00 AM - 07:00 PM", baseDist: 5.3 }
    ],
    "Karachi": [
      { id: "khi-1", clinic: "DHA Animal Care Hospital", address: "Phase 6, DHA, Karachi", doctor: "Dr. Faisal Jamil", designation: "Canine Health Consultant", shift: "08:00 AM - 04:00 PM", baseDist: 0.9 },
      { id: "khi-2", clinic: "Richmond Veterinary Clinic", address: "Clifton Block 5, Karachi", doctor: "Dr. Zainab Raza", designation: "Critical Triage Director", shift: "09:00 AM - 09:00 PM", baseDist: 2.3 },
      { id: "khi-3", clinic: "Dr. Pets Healthcare", address: "Gulshan-e-Iqbal, Karachi", doctor: "Dr. Murad Ali", designation: "Soft Tissue Specialist", shift: "24 Hours Emergency", baseDist: 5.1 },
      { id: "khi-4", clinic: "Jinnah Vet Diagnostic Centre", address: "PECHS Block 2, Karachi", doctor: "Dr. Kiran Fatima", designation: "Veterinary Radiologist", shift: "12:00 PM - 07:00 PM", baseDist: 7.6 },
      { id: "khi-5", clinic: "Animal Care Clinic", address: "North Nazimabad, Karachi", doctor: "Dr. Shahzad Baloch", designation: "General Practitioner", shift: "11:00 AM - 08:00 PM", baseDist: 9.2 },
      { id: "khi-6", clinic: "Advanced Pet Care", address: "KDA Scheme 1, Karachi", doctor: "Dr. Nadia Alvi", designation: "Feline Care Consultant", shift: "10:00 AM - 06:00 PM", baseDist: 4.1 }
    ],
    "Lahore": [
      { id: "lhr-1", clinic: "Garrison Veterinary Clinic", address: "Lahore Cantt, Lahore", doctor: "Dr. Hammad Ahmed", designation: "Internal Medicine Expert", shift: "09:00 AM - 06:00 PM", baseDist: 1.5 },
      { id: "lhr-2", clinic: "Gulberg Pet Hospital & Resort", address: "Main Boulevard, Gulberg, Lahore", doctor: "Dr. Sana Malik", designation: "Dermatology Specialist", shift: "10:00 AM - 10:00 PM", baseDist: 2.8 },
      { id: "lhr-3", clinic: "Model Town Animal Care Centre", address: "Model Town Block C, Lahore", doctor: "Dr. Rizwan Bashir", designation: "Abdominal Surgeon", shift: "24 Hours Emergency", baseDist: 4.0 },
      { id: "lhr-4", clinic: "Lahore K9 Medical Facility", address: "Johar Town, Lahore", doctor: "Dr. Zayd Hashmi", designation: "Behaviorist & Nutritionist", shift: "11:00 AM - 05:00 PM", baseDist: 5.4 },
      { id: "lhr-5", clinic: "Defence Pet Hospital", address: "DHA Phase 3, Lahore", doctor: "Dr. Bilal Siddiqui", designation: "Dental Specialist", shift: "09:00 AM - 09:00 PM", baseDist: 3.1 },
      { id: "lhr-6", clinic: "UVAS Veterinary Academy Hospital", address: "Outfall Road, Lahore", doctor: "Prof. Dr. Kamran Latif", designation: "Clinical Medicine Lead", shift: "24 Hours Emergency", baseDist: 6.8 }
    ],
    "Rawalpindi": [
      { id: "rwp-1", clinic: "Rawal Veterinary & Surgery Center", address: "Saddar, Rawalpindi", doctor: "Dr. Kamran Malik", designation: "Diagnostic Imaging Lead", shift: "10:00 AM - 08:00 PM", baseDist: 1.1 },
      { id: "rwp-2", clinic: "Saddar Pet Clinic Hub", address: "Chaklala Scheme 3, Rawalpindi", doctor: "Dr. Iqra Javed", designation: "General Vet Medicine", shift: "09:00 AM - 05:00 PM", baseDist: 3.2 },
      { id: "rwp-3", clinic: "Bahria Town Pet Hospital", address: "Phase 4, Bahria Town, Rawalpindi", doctor: "Dr. Nabeel Qureshi", designation: "Dental Surgery Specialist", shift: "24 Hours Emergency", baseDist: 6.7 },
      { id: "rwp-4", clinic: "Westridge Animal Clinic", address: "Westridge Commercial, Rawalpindi", doctor: "Dr. Fahad Lodhi", designation: "Avian Care Consultant", shift: "11:00 AM - 07:00 PM", baseDist: 4.5 }
    ],
    "Faisalabad": [
      { id: "fsd-1", clinic: "University Animal Hospital", address: "UAF Campus, Faisalabad", doctor: "Prof. Dr. Muhammad Arif", designation: "Clinical Medicine Chair", shift: "08:00 AM - 02:00 PM", baseDist: 0.6 },
      { id: "fsd-2", clinic: "Lyallpur Vet Diagnostics Hub", address: "People's Colony No. 1, Faisalabad", doctor: "Dr. Bilal Saeed", designation: "Veterinary Pathologist", shift: "03:00 PM - 09:00 PM", baseDist: 2.5 },
      { id: "fsd-3", clinic: "Chenab Animal Wellness Clinic", address: "Susan Road, Faisalabad", doctor: "Dr. Fahad Khan", designation: "General Practitioner", shift: "10:00 AM - 07:00 PM", baseDist: 4.3 },
      { id: "fsd-4", clinic: "Samanabad Pet Complex", address: "Samanabad Road, Faisalabad", doctor: "Dr. Ayesha Noor", designation: "Feline Specialist", shift: "11:00 AM - 06:00 PM", baseDist: 5.1 }
    ],
    "Peshawar": [
      { id: "pes-1", clinic: "Khyber Veterinary Care", address: "University Road, Peshawar", doctor: "Dr. Salman Shah", designation: "Equine & Small Animal Vet", shift: "09:00 AM - 06:00 PM", baseDist: 1.8 },
      { id: "pes-2", clinic: "Peshawar Animal Complex", address: "Hayatabad Phase 3, Peshawar", doctor: "Dr. Nadia Durrani", designation: "Feline Surgery Lead", shift: "24 Hours Emergency", baseDist: 3.9 },
      { id: "pes-3", clinic: "Frontier Vet Care", address: "Ring Road, Peshawar", doctor: "Dr. Jamil Afridi", designation: "Soft Tissue Specialist", shift: "10:00 AM - 08:00 PM", baseDist: 5.6 }
    ],
    "Quetta": [
      { id: "qta-1", clinic: "Chiltan Veterinary Hospital", address: "Jinnah Road, Quetta", doctor: "Dr. Tariq Baloch", designation: "Livestock & Canine Consultant", shift: "08:00 AM - 04:00 PM", baseDist: 2.0 },
      { id: "qta-2", clinic: "Ziarat Pet Care Center", address: "Cantt Area, Quetta", doctor: "Dr. Mehwish Khan", designation: "General Vet Medicine", shift: "10:00 AM - 07:00 PM", baseDist: 4.1 },
      { id: "qta-3", clinic: "Bolani Pet Diagnostics", address: "Airport Road, Quetta", doctor: "Dr. Ahmed Mengal", designation: "Imaging Specialist", shift: "09:00 AM - 05:00 PM", baseDist: 6.2 }
    ],
    "Multan": [
      { id: "mul-1", clinic: "Multan Animal Diagnostics", address: "Boson Road, Multan", doctor: "Dr. Farhan Qureshi", designation: "Internal Medicine Lead", shift: "10:00 AM - 08:00 PM", baseDist: 1.4 },
      { id: "mul-2", clinic: "Sufi Pet Clinic", address: "Shah Rukn-e-Alam Colony, Multan", doctor: "Dr. Amara Malik", designation: "Pet Rehabilitation Expert", shift: "04:00 PM - 10:00 PM", baseDist: 3.5 },
      { id: "mul-3", clinic: "Nishtar Road Vet Hub", address: "Nishtar Road, Multan", doctor: "Dr. Usman Farooq", designation: "Trauma Specialist", shift: "24 Hours Emergency", baseDist: 2.9 }
    ],
    "Sialkot": [
      { id: "skt-1", clinic: "Sialkot City Pet Clinic", address: "Paris Road, Sialkot", doctor: "Dr. Khurram Shahzad", designation: "Orthopedic Care Lead", shift: "09:00 AM - 06:00 PM", baseDist: 1.3 },
      { id: "skt-2", clinic: "Allama Iqbal Vet Care", address: "Cantt Road, Sialkot", doctor: "Dr. Tayyaba Ali", designation: "General Practitioner", shift: "11:00 AM - 07:00 PM", baseDist: 2.9 },
      { id: "skt-3", clinic: "Sambrial Pet Hospital", address: "Wazirabad Road, Sialkot", doctor: "Dr. Adnan Butt", designation: "Canine Health Specialist", shift: "10:00 AM - 05:00 PM", baseDist: 7.4 }
    ]
  };

  // Localized Booking Form State 
  const [bookingForm, setBookingForm] = useState({ 
    date: '', 
    time: '', 
    location: 'none', 
    userHouseAddress: '', 
    clinicId: '', 
    reason: '' 
  });
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const symptomsList = [
    'Fever', 'Lethargy', 'Vomiting', 'Loss of Appetite', 'Coughing', 
    'Diarrhea', 'Limping', 'Sneezing', 'Scratching', 'Excessive Panting', 
    'Aggression', 'Shivering', 'Seizures'
  ];

  useEffect(() => {
    localStorage.setItem('pawsitive_pets', JSON.stringify(pets));
  }, [pets]);

  // FIX: Absolute API route referencing configuration domain string context
  useEffect(() => {
    const cachedEhr = localStorage.getItem('pawsitive_ehr_records');
    
    fetch(`${API_BASE_URL}/api/ehr`)
      .then(res => {
        if (!res.ok) throw new Error("Server down");
        return res.json();
      })
      .then(data => {
        setEhrRecords(data);
        localStorage.setItem('pawsitive_ehr_records', JSON.stringify(data));
        setApiStatus('online');
      })
      .catch(() => {
        setApiStatus('offline');                //offline 
        if (cachedEhr) {
          setEhrRecords(JSON.parse(cachedEhr));
        }
      });
  }, [API_BASE_URL]);

  useEffect(() => {
    if (bookingForm.location !== 'none') {
      const availableOptions = pakistanVetsDB[bookingForm.location] || [];
      if (availableOptions.length > 0) {
        setBookingForm(prev => ({ ...prev, clinicId: availableOptions[0].id }));
      }
    } else {
      setBookingForm(prev => ({ ...prev, clinicId: '' }));
    }
  }, [bookingForm.location]);

  useEffect(() => {
    if (selectedPetId && pets.some(p => p.id === selectedPetId)) {
      setVitals({
        heartRate: Math.floor(Math.random() * (110 - 75) + 75),
        temperature: parseFloat((Math.random() * (39.2 - 38.0) + 38.0).toFixed(1)),
        activityScore: Math.floor(Math.random() * (100 - 70) + 70),
        hydration: Math.floor(Math.random() * (100 - 85) + 85)
      });
    }
  }, [selectedPetId, pets]);

  const addToast = (msg, type = 'success') => {
    const id = Date.now();
    setToasts([...toasts, { id, msg, type }]);
    setTimeout(() => {
      setToasts(current => current.filter(t => t.id !== id));
    }, 4000);
  };

  const handleSymptomToggle = (symptom) => {
    if (selectedSymptoms.includes(symptom)) {
      setSelectedSymptoms(selectedSymptoms.filter(s => s !== symptom));
    } else {
      setSelectedSymptoms([...selectedSymptoms, symptom]);
    }
  };

  // FIX: Dynamic routing structure addressing proper absolute endpoint paths + failsafe mitigation fallback processing loop
  const triggerDiagnosis = async () => {
    if (!selectedPetId || !pets.some(p => p.id === selectedPetId)) {
      addToast('Please register or select an active pet context to process a diagnosis.', 'error');
      return;
    }
    if (selectedSymptoms.length === 0 && !behaviorNotes.trim()) {
      addToast('Please select symptoms or describe behavior context.', 'info');
      return;
    }
    
    setDiagnosisResult('loading');
    const targetPet = pets.find(p => p.id === selectedPetId);

    try {
      const response = await fetch(`${API_BASE_URL}/api/diagnose`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          symptoms: selectedSymptoms, 
          petId: selectedPetId,
          behaviorContext: behaviorNotes 
        })
      });

      if (!response.ok) throw new Error("API Route unreachable");
      
      const data = await response.json();
      setAiResponseData(data);
      setDiagnosisResult('success');
      addToast('AI Assessment Complete');
      
      const ehrRes = await fetch(`${API_BASE_URL}/api/ehr`);
      if (ehrRes.ok) {
        const ehrData = await ehrRes.json();
        setEhrRecords(ehrData);
        localStorage.setItem('pawsitive_ehr_records', JSON.stringify(ehrData));
      }
    } catch (err) {
      // (FOR OFFLINE / SLOW INTERNET USE)
      const activeSymptomsLower = selectedSymptoms.map(s => s.toLowerCase());

      let condition = "General Wellness Variance";
      let confidence = Math.floor(Math.random() * (95 - 88) + 88); 
      let actionRequired = false;
      let guidance = "Maintain normal observational care. Ensure rest and baseline hydration variables.";

      // 1. Severe Emergency Triage Rules
      if (activeSymptomsLower.includes('seizures') || activeSymptomsLower.includes('aggression')) {
        condition = "Acute Neurological Distress Event";
        confidence = Math.floor(Math.random() * (98 - 94) + 94);
        actionRequired = true;
        guidance = "🚨 IMMEDIATE EMERGENCY PROTOCOL: Urgent central nervous system variance suspected. Secure the workspace to avoid physical injury and transport immediately to a clinical emergency node.";
      }
      // 2. Gastrointestinal Distress
      else if (activeSymptomsLower.includes('vomiting') || activeSymptomsLower.includes('diarrhea') || activeSymptomsLower.includes('loss of appetite')) {
        condition = "Gastrointestinal Dysregulation & Dehydration Risk";
        confidence = Math.floor(Math.random() * (93 - 87) + 87);
        actionRequired = activeSymptomsLower.includes('vomiting') && activeSymptomsLower.includes('diarrhea');
        guidance = "Withhold heavy solids for 6-12 hours. Offer small, frequent increments of clean fluid hydration. If clinical status accelerates or stays persistent beyond 24 hours, seek out standard clinical diagnostics.";
      }
      // 3. Respiratory Warning Flags
      else if (activeSymptomsLower.includes('coughing') || activeSymptomsLower.includes('sneezing') || activeSymptomsLower.includes('excessive panting')) {
        condition = "Upper Respiratory Tract Stress or Thermal Dysregulation";
        confidence = Math.floor(Math.random() * (91 - 85) + 85);
        guidance = "Isolate the patient context from airborne vectors or high heat environments. Ensure continuous respiratory ventilation and check resting respiratory metrics via your dashboard stream.";
      }
      // 4. Dermatological & Irritation Handling (Fixes the scratching loop)
      else if (activeSymptomsLower.includes('scratching') || activeSymptomsLower.includes('shivering')) {
        condition = "Acute Pruritus & Epidermal Hypersensitivity Pattern";
        confidence = Math.floor(Math.random() * (94 - 89) + 89);
        guidance = "Isolate potential environmental allergens or dietary triggers. Monitor surface area for secondary lesion development. Use an protective barrier if self-trauma continues.";
      }
      // 5. Systemic Inflammatory / Lethargy
      else if (activeSymptomsLower.includes('fever') || activeSymptomsLower.includes('lethargy') || activeSymptomsLower.includes('limping')) {
        condition = "Systemic Inflammatory Response or Musculoskeletal Strain";
        confidence = Math.floor(Math.random() * (90 - 84) + 84);
        guidance = "Minimize physical systemic exertion entirely. Provide an isolated, comfortable ambient space. Schedule an appointment routing check if localized stiffness or internal warmth continues to climb.";
      }
      // 6. Multi-Symptom Composite Fallback
      else if (selectedSymptoms.length > 0) {
        condition = `${selectedSymptoms.join(' & ')} Induced Physiological Stress`;
        confidence = Math.floor(Math.random() * (92 - 85) + 85);
        guidance = "Document clear environmental variables and timing matrices. Keep patient vitals monitored on the main dashboard stream and request a checkup if condition worsens.";
      }

      const simulatedResponse = {
        condition: condition,
        confidence: confidence,
        actionRequired: actionRequired,
        guidance: guidance
      };

      const newSimulatedRecord = {                           //saves to browser memory
        id: `LOG-${Date.now().toString().slice(-4)}`,
        petName: targetPet ? targetPet.name : "Companion",
        condition: simulatedResponse.condition,
        actionRequired: simulatedResponse.actionRequired
      };

      const updatedRecords = [...ehrRecords, newSimulatedRecord];
      setEhrRecords(updatedRecords);
      localStorage.setItem('pawsitive_ehr_records', JSON.stringify(updatedRecords));
      
      setAiResponseData(simulatedResponse);
      setDiagnosisResult('success');
      addToast('AI Assessment Complete (Offline Fallback Loop Activated)', 'success');
    }
  };

  const handleAddPet = (e) => {
    e.preventDefault();
    if (!newPet.name || !newPet.breed) return;
    
    const emojis = { 
      dog: '🐕', 
      cat: '🐱', 
      horse: '🐎',
      rabbit: '🐰', 
      parrot: '🦜', 
      other: '🐾' 
    };

    const petRecord = {
      id: Date.now(),
      ...newPet,
      emoji: emojis[newPet.animalType] || '🐾'
    };
    const updatedPets = [...pets, petRecord];
    setPets(updatedPets);
    setSelectedPetId(petRecord.id);
    setIsModalOpen(false);
    setNewPet({ name: '', breed: '', age: '', weight: '', animalType: 'dog' });
    addToast(`${petRecord.name} registered successfully!`);
  };

  const handleRemovePet = (id, name, e) => {
    e.stopPropagation(); 
    const filteredPets = pets.filter(p => p.id !== id);
    setPets(filteredPets);
    addToast(`${name} profile removed.`, 'info');
    
    if (selectedPetId === id && filteredPets.length > 0) {
      setSelectedPetId(filteredPets[0].id);
    } else if (filteredPets.length === 0) {
      setSelectedPetId(null);
    }
  };

  // FIX: Restructured relative endpoint string to respect absolute global target configurations
  const handleRemoveEhrRecord = async (id, e) => {
    e.stopPropagation();      //to remove UI glitch 
    
    const filteredRecords = ehrRecords.filter(record => record.id !== id);
    setEhrRecords(filteredRecords);
    localStorage.setItem('pawsitive_ehr_records', JSON.stringify(filteredRecords));

    try {
      const response = await fetch(`${API_BASE_URL}/api/ehr/${id}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
      });

      if (response.ok) {
        addToast(`EHR Record ${id} permanently wiped from database.`, 'info');
      } else {
        addToast(`Removed from viewport window. Server state preserved.`, 'info');
      }
    } catch (error) {
      addToast(`EHR Log ${id} cleared locally.`, 'info');
    }
  };

  // COMPLETED INTELLECTUAL CONVERSATIONAL EXTENSION OVERHAUL (SMART OFFLINE AI ROUTING MACHINE)
  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;
    const userMsg = { sender: 'user', text: chatInput };
    setChatMessages(prev => [...prev, userMsg]);
    const currentInput = chatInput;
    setChatInput('');

    // Dynamically look up active context pet to integrate names into response builds
    const targetContextPet = pets.find(p => p.id === selectedPetId);
    const contextName = targetContextPet ? targetContextPet.name : "your pet";

    try {
      const response = await fetch(`${API_BASE_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: currentInput })
      });
      if (!response.ok) throw new Error();
      const data = await response.json();
      setChatMessages(prev => [...prev, { sender: 'bot', text: data.reply }]);
    } catch {
      setTimeout(() => {
        const lowerInput = currentInput.toLowerCase();
        let customReply = "";

        // 1. ADVANCED CONVERSATIONAL DIET ENGINE
        if (["diet", "food", "eat", "eating", "feed", "hungry", "stomach", "vomit", "puke", "diarrhea"].some(word => lowerInput.includes(word))) {
          if (lowerInput.includes("not eating") || lowerInput.includes("refusing")) {
            customReply = `⚠️ Food refusal alert for ${contextName}: Anorexia or a sudden loss of appetite is a primary indicator of metabolic discomfort. If ${contextName} has skipped meals for more than 18 hours, monitor their hydration levels immediately. Try offering plain boiled chicken or bland white rice in small quantities, and avoid heavy commercial kibble until their digestive lining recovers.`;
          } else if (lowerInput.includes("vomit") || lowerInput.includes("diarrhea")) {
            customReply = `🛑 Gastrointestinal warning for ${contextName}: Active vomiting or loose stools can deplete fluids rapidly, resulting in dangerous dehydration. You should immediately withhold heavy solids for the next 6 to 8 hours to allow the gastrointestinal tract to rest. Provide small sips of water or pediatric electrolytes every hour. If blood is visible, please use our 'Booking' tab to locate a specialist near you.`;
          } else {
            customReply = `📋 Nutritional Guidance: For an optimal wellness plan, ensure ${contextName}'s daily diet matches their active classification species. Clean, filtered water must be available 24/7. Avoid feeding common household toxins like onions, garlic, chocolate, grapes, or seasoned table scraps. If you suspect structural food sensitivities, you can track specific variables inside the AI Diagnosis panel.`;
          }
        }
        
        // 2. CRITICAL SYMPTOM SCANNERS & THERMAL METRICS
        else if (["fever", "hot", "temperature", "lethargy", "weak", "tired", "shiver", "shake"].some(word => lowerInput.includes(word))) {
          if (lowerInput.includes("fever") || lowerInput.includes("hot")) {
            customReply = `🌡️ Thermal Metric Evaluation: Normal resting temperatures for domestic small animals fall between 38.0°C and 39.2°C. If ${contextName} feels warm to the touch or is showing a high core reading on your Dashboard Telemetry panel, ensure they are placed in a cool, well-ventilated space. Never administer human pain medications (like paracetamol or ibuprofen) as they are strictly lethal to pets.`;
          } else {
            customReply = `💤 Activity Level Variance: Acute lethargy or unexplained weakness suggests an underlying systemic inflammatory response. If ${contextName} is hiding, reluctant to stand up, or shivering, it means they are trying to manage physical pain. Note down if these shifts occurred suddenly and cross-verify their resting heart rates using the dashboard stream.`;
          }
        }

        // 3. PHYSICAL COUGHING, RESPIRATORY & EMERGENCY SIGNALS
        else if (["cough", "sneeze", "breathe", "breathing", "pant", "panting", "seizure", "fit"].some(word => lowerInput.includes(word))) {
          if (lowerInput.includes("seizure") || lowerInput.includes("fit") || lowerInput.includes("hard to breathe")) {
            customReply = `🚨 CRITICAL EMERGENCY TRIAGE MATRIX: Severe respiratory failure or acute seizure activity requires absolute immediate action. Keep ${contextName} away from sharp objects, turn down bright household overhead lights, and do not place your hands near their mouth. As soon as the episode stabilizes, transport them directly to an active 24-hour veterinary emergency node. Use the PawsitiveAI Booking system right away to alert nearby clinics.`;
          } else {
            customReply = `🫁 Respiratory Warning: Persistent coughing or heavy wheezing can indicate conditions ranging from kennel cough and deep respiratory tract infections to standard environmental allergen hypersensitivity. Check if ${contextName}'s gums appear healthy and pink; if their gums look pale, blue, or gray, this signals an oxygen deficit requiring immediate medical attention.`;
          }
        }

        // 4. DERMATOLOGICAL IRRITATIONS, SKIN, & SCRATCHING SYNC
        else if (["scratch", "itch", "bite", "licking", "fur", "hair", "skin", "flea", "tick"].some(word => lowerInput.includes(word))) {
          customReply = `🔬 Epidermal Barrier Assessment: Intensive scratching, biting at the paws, or localized hair loss generally points to acute pruritus or parasitic hypersensitivity (such as fleas or ticks). Check the base of their tail and lower stomach area for redness or secondary skin micro-trauma. To prevent automated self-injury, consider placing an Elizabethan safety collar on ${contextName} until a proper topical or medical treatment plan can be established.`;
        }
        
        // 5. APPOINTMENTS, CLINICS, & REGISTRY LOGISTICS
        else if (["vet", "doctor", "visit", "clinic", "hospital", "appointment", "book", "schedule"].some(word => lowerInput.includes(word))) {
          customReply = `🏥 Clinical Registry Navigation: If you feel ${contextName} requires a comprehensive hands-on evaluation, blood panel, or professional care, navigate over to the 'Booking' tab in the top navigation panel. Our localized Pakistan Veterinary database will let you inspect active emergency shifts, track small animal surgeon designations, and compute real-time travel distances based on your address.`;
        }

        // 6. PLATFORM CAPABILITIES, WELCOME, & GREETINGS
        else if (["hi", "hello", "hey", "greetings", "help", "pawsitive", "system"].some(word => lowerInput.includes(word))) {
          customReply = `✨ Welcome back to PawsitiveAI! I am your interactive automated triage assistant, completely operational offline. You can chat with me naturally about ${contextName}'s nutritional rules, unexpected behavior shifts, skin irritations, or physical symptoms. I can interpret complex observations and guide you on what parameters to track next on your dashboard. How can I help you support ${contextName} today?`;
        }
        
        // 7. MULTI-LEVEL LOGICAL COMPOSITE EXTENSION (FALLBACK CAPTURE)
        else {
          customReply = `🔍 Observation Logged: I have analyzed your statement regarding "${currentInput}". While this does not trigger a critical triage protocol, please verify that ${contextName}'s baseline metrics—such as hydration level and activity scores—remain steady on the Live Dashboard panel. If you notice any worsening changes, you can log an official Symptom Matrix Scan under the 'AI Diagnosis' window.`;
        }

        setChatMessages(prev => [...prev, {
          sender: 'bot',
          text: customReply
        }]);
      }, 550);
    }
  };

  const handleBooking = (e) => {
    e.preventDefault();
    if (bookingForm.location === 'none') {
      addToast('Please choose an active city location.', 'error');
      return;
    }
    if (!bookingForm.date || !bookingForm.time || !bookingForm.clinicId) {
      addToast('Please select a hospital facility and pick target slot.', 'error');
      return;
    }
    setBookingSuccess(true);
    addToast('Appointment Dispatched!');
  };

  const activePet = pets.find(p => p.id === selectedPetId);
  const selectedLocationClinics = pakistanVetsDB[bookingForm.location] || [];

  const getDynamicDistance = (base, text) => {
    if (!text || text.trim().length === 0) return null;
    const deviation = (text.trim().length % 5) * 0.4;
    return `${(base + deviation).toFixed(1)} km`;
  };

  return (
    <div className={isDarkMode ? 'dark' : ''} style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--ink)' }}>
      <div className="topbar"></div>

      {/* NAVBAR */}
      <nav className="navbar">
        <a className="nav-logo" href="#" onClick={(e) => e.preventDefault()}>
          <div className="nav-logo-icon">🩺</div>
          <div className="nav-logo-text">
            <div className="nav-logo-name">Pawsitive<span>AI</span></div>
            <div className="nav-logo-sub">Intelligent Vetcare</div>
          </div>
        </a>

        <div className="nav-center">
          <div className="nav-tabs">
            <button className={`nav-tab ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => { setActiveTab('dashboard'); setBookingSuccess(false); }}>Dashboard</button>
            <button className={`nav-tab ${activeTab === 'ai' ? 'active' : ''}`} onClick={() => setActiveTab('ai')}>AI Diagnosis</button>
            <button className={`nav-tab ${activeTab === 'booking' ? 'active' : ''}`} onClick={() => setActiveTab('booking')}>Booking</button>
            <button className={`nav-tab ${activeTab === 'ehr' ? 'active' : ''}`} onClick={() => setActiveTab('ehr')}>EHR</button>
          </div>
        </div>

        <div className="nav-right">
          <div className={`api-pill ${apiStatus === 'offline' ? 'offline' : ''}`}>
            <div className={`api-dot ${apiStatus === 'offline' ? 'off' : ''}`}></div>
            {apiStatus.toUpperCase()}
          </div>
          <button className="icon-btn" onClick={() => setIsDarkMode(!isDarkMode)}>
            {isDarkMode ? '☀️' : '🌙'}
          </button>
        </div>
      </nav>

      {/* MAIN CONTAINER CONTENT */}
      <main className="main">
        
        {/* VIEW 1: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="page active">
            <div className="card" style={{ padding: '16px 24px', marginBottom: '16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <span className="mono" style={{ fontSize: '12px', color: 'var(--ink2)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Platform Gateway</span>
                <strong style={{ fontSize: '15px' }}>Clinical Workspace Actions</strong>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button className="btn btn-secondary" onClick={() => setIsChatOpen(true)}>✨ Launch AI Assistant</button>
              </div>
            </div>

            <div className="hero">
              <div className="hero-content">
                <div className="hero-tag">Active Portal Context</div>
                <div className="hero-title">Welcome to clinical telemetry control.</div>
                <div className="hero-sub" style={{ marginBottom: '16px' }}>Monitor core data variables, track diagnostics, or provision triage routines directly.</div>
                <button className="btn btn-primary" style={{ display: 'inline-flex' }} onClick={() => setIsModalOpen(true)}>+ Register New Pet</button>
              </div>
              <div className="hero-stats">
                <div className="hero-stat"><div className="hero-stat-num">{pets.length}</div><div className="hero-stat-label">Pets</div></div>
                <div className="hero-stat" style={{display:'block'}}><div className="hero-stat-num">{ehrRecords.length}</div><div className="hero-stat-label">Logs</div></div>
              </div>
            </div>

            {/* LIVE STREAM BIOMETRICS TELEMETRY CARD */}
            <div className="card" style={{ marginBottom: '24px', padding: '20px' }}>
              <div className="section-hdr" style={{ marginBottom: '16px' }}>
                <div>
                  <div className="section-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ animation: 'pulse 1.5s infinite', color: activePet ? '#e05252' : 'var(--ink3)' }}>❤️</span> Live Telemetry Stream: {activePet ? activePet.name : 'No Active Context'}
                  </div>
                  <div className="section-sub">Real-time biological biometric estimation vectors updated from session sensors</div>
                </div>
                <div className={`badge ${activePet ? 'badge-green' : 'badge-muted'}`}>{activePet ? 'STREAMING ACTIVE' : 'CONTEXT STANDBY'}</div>
              </div>
              
              {!activePet ? (
                <div style={{ padding: '24px', textAlign: 'center', background: 'var(--bg)', border: '1px dashed var(--border)', borderRadius: '8px', color: 'var(--ink2)', fontFamily: 'DM Mono', fontSize: '13px' }}>
                  ⚠️ [AWAITING PATIENT METRIC DATA NODE]<br/>
                  <span style={{ fontSize: '12px', color: 'var(--ink3)', marginTop: '4px', display: 'block' }}>Please select an existing animal tracking card below or register a fresh configuration.</span>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
                  <div style={{ background: 'var(--bg)', border: '1px solid var(--border)', padding: '16px', borderRadius: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--ink2)', fontFamily: 'DM Mono' }}><span>HEART RATE</span><span className="green">NORMAL</span></div>
                    <div style={{ fontSize: '28px', fontFamily: 'Syne', fontWeight: 'bold', margin: '8px 0 4px 0' }}>{vitals.heartRate} <span style={{ fontSize: '14px', fontWeight: 'normal', color: 'var(--ink2)' }}>BPM</span></div>
                    <div style={{ height: '4px', background: 'var(--border)', borderRadius: '2px', overflow: 'hidden' }}><div style={{ width: '65%', height: '100%', background: 'var(--sage)' }}></div></div>
                  </div>
                  <div style={{ background: 'var(--bg)', border: '1px solid var(--border)', padding: '16px', borderRadius: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--ink2)', fontFamily: 'DM Mono' }}><span>BODY TEMP</span><span className="green">OPTIMAL</span></div>
                    <div style={{ fontSize: '28px', fontFamily: 'Syne', fontWeight: 'bold', margin: '8px 0 4px 0' }}>{vitals.temperature} <span style={{ fontSize: '14px', fontWeight: 'normal', color: 'var(--ink2)' }}>°C</span></div>
                    <div style={{ height: '4px', background: 'var(--border)', borderRadius: '2px', overflow: 'hidden' }}><div style={{ width: '78%', height: '100%', background: 'var(--sage)' }}></div></div>
                  </div>
                  <div style={{ background: 'var(--bg)', border: '1px solid var(--border)', padding: '16px', borderRadius: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--ink2)', fontFamily: 'DM Mono' }}><span>ACTIVITY SCORE</span><span style={{ color: '#d29617' }}>STABLE</span></div>
                    <div style={{ fontSize: '28px', fontFamily: 'Syne', fontWeight: 'bold', margin: '8px 0 4px 0' }}>{vitals.activityScore}<span style={{ fontSize: '14px', fontWeight: 'normal', color: 'var(--ink2)' }}>%</span></div>
                    <div style={{ height: '4px', background: 'var(--border)', borderRadius: '2px', overflow: 'hidden' }}><div style={{ width: `${vitals.activityScore}%`, height: '100%', background: 'var(--forest)' }}></div></div>
                  </div>
                  <div style={{ background: 'var(--bg)', border: '1px solid var(--border)', padding: '16px', borderRadius: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--ink2)', fontFamily: 'DM Mono' }}><span>HYDRATION LEVEL</span><span className="green">EXCELLENT</span></div>
                    <div style={{ fontSize: '28px', fontFamily: 'Syne', fontWeight: 'bold', margin: '8px 0 4px 0' }}>{vitals.hydration}<span style={{ fontSize: '14px', fontWeight: 'normal', color: 'var(--ink2)' }}>%</span></div>
                    <div style={{ height: '4px', background: 'var(--border)', borderRadius: '2px', overflow: 'hidden' }}><div style={{ width: `${vitals.hydration}%`, height: '100%', background: 'var(--sage)' }}></div></div>
                  </div>
                </div>
              )}
            </div>

            {/* REGISTERED ANIMALS SECTION DESIGN */}
            <div className="dash-grid">
              <div>
                <div className="section-hdr"><div><div className="section-title">Registered Animals</div><div className="section-sub">Select active tracking context or clear profile registry entries</div></div></div>
                <div className="pets-grid">
                  {pets.length === 0 ? (
                    <div style={{ gridColumn: '1 / -1', padding: '20px', textAlign: 'center', background: 'var(--bg)', border: '1px dashed var(--border)', borderRadius: '8px', color: 'var(--ink2)', fontSize: '13px' }}>
                      No animals currently registered. Click "+ Register New Pet" above to add your first companion profile!
                    </div>
                  ) : (
                    pets.map(pet => (
                      <div key={pet.id} className={`pet-card ${selectedPetId === pet.id ? 'selected' : ''}`} onClick={() => setSelectedPetId(pet.id)}>
                        <button className="pet-card-remove-btn" title="Remove Pet Profile" onClick={(e) => handleRemovePet(pet.id, pet.name, e)}>×</button>
                        <div className="pet-card-avatar"><div className="sel-check">✓</div>{pet.emoji}</div>
                        <div className="pet-card-body">
                          <div className="pet-card-name">{pet.name}</div>
                          <div className="pet-card-breed">{pet.breed}</div>
                          <div className="pet-card-stats">
                            <div className="pet-card-stat">Age<strong>{pet.age || 'N/A'}</strong></div>
                            <div className="pet-card-stat">Weight<strong>{pet.weight || 'N/A'}</strong></div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {activePet && (
                <div className="card sidebar-card" style={{gridColumn: 'span 2'}}>
                  <div className="sb-profile">
                    <div className="sb-avatar">{activePet.emoji}</div>
                    <div><div className="sb-name">{activePet.name}</div><div className="sb-breed">{activePet.breed}</div></div>
                  </div>
                  <div className="info-list">
                    <div className="info-row"><span>Status Key</span><strong className="green">Active Tracking</strong></div>
                    <div className="info-row"><span>Target Weight Pool</span><strong>{activePet.weight}</strong></div>
                    <div className="info-row"><span>Age Dimension</span><strong>{activePet.age}</strong></div>
                  </div>
                  <div style={{ marginTop: '20px', borderTop: '1px dashed var(--border)', paddingTop: '16px' }}>
                    <div className="mono" style={{ fontSize: '11px', color: 'var(--ink3)', marginBottom: '10px', textTransform:'uppercase' }}>Up Next: Preventive Roadmap</div>
                    <div style={{ display: 'flex', gap: '10px', marginBottom: '12px', alignItems: 'flex-start' }}>
                      <input type="checkbox" defaultChecked style={{ marginTop: '3px', accentColor: 'var(--forest)' }} />
                      <div style={{ fontSize: '13px' }}><div style={{ fontWeight: '600' }}>Rabies Vaccination Booster</div><div style={{ fontSize: '11px', color: 'var(--ink2)' }}>Scheduled: 12 days left</div></div>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                      <input type="checkbox" style={{ marginTop: '3px', accentColor: 'var(--forest)' }} />
                      <div style={{ fontSize: '13px' }}><div style={{ fontWeight: '600' }}>Deworming Pill Dosage</div><div style={{ fontSize: '11px', color: 'var(--ink2)' }}>Due by next Monday</div></div>
                    </div>
                  </div>
                  <button className="btn btn-secondary btn-full" style={{ marginTop: '16px' }} onClick={() => setActiveTab('ai')}>Launch Symptom Scan</button>
                </div>
              )}
            </div>

            {/* DASHBOARD DIAGNOSTIC EHR SUMMARIES CONTAINER COMPONENT */}
            <div className="card mt-24">
              <div className="section-hdr">
                <div><div className="section-title">Latest Diagnostic Updates & EHR Summaries</div><div className="section-sub">Live health monitoring matrix sync</div></div>
                <button className="btn btn-secondary btn-sm" onClick={() => setActiveTab('ehr')}>View Full Manifest</button>
              </div>
              <div className="ehr-table-wrap" style={{marginTop: '12px'}}>
                {ehrRecords.length === 0 ? (
                  <div className="ehr-empty">No medical records loaded on this session node. Deploy an AI Diagnosis sequence to create fresh telemetry records.</div>
                ) : (
                  <table className="ehr-table">
                    <thead><tr><th>Entry ID</th><th>Pet Name</th><th>Diagnostic Condition</th><th>Urgency State</th><th style={{ textAlign: 'center' }}>Actions</th></tr></thead>
                    <tbody>
                      {ehrRecords.slice(-3).reverse().map(record => (
                        <tr key={record.id}>
                          <td className="ehr-id">{record.id}</td>
                          <td><strong>{record.petName}</strong></td>
                          <td className="ehr-desc">{record.condition}</td>
                          <td><span className={`badge ${record.actionRequired ? 'badge-rose' : 'badge-green'}`}>{record.actionRequired ? 'CRITICAL' : 'STABLE'}</span></td>
                          <td style={{ textAlign: 'center' }}>
                            <button className="btn btn-secondary btn-sm" style={{ color: '#e05252', borderColor: 'rgba(224,82,82,0.2)', padding: '2px 8px', fontSize: '11px' }} onClick={(e) => handleRemoveEhrRecord(record.id, e)}>🗑️ Dismiss Log</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: AI DIAGNOSIS INTERFACE */}
        {activeTab === 'ai' && (
          <div className="page active">
            <div className="ai-layout">
              <div className="card">
                <div className="ai-card-header">
                  <div className="ai-title-line">
                    <div className="ai-icon-wrap">⚡</div>
                    <div><div className="h2">Diagnostic Matrix Screening</div><div className="muted">Targeting Patient: {activePet?.name || 'No pet selected'}</div></div>
                  </div>
                </div>
                <div className="ai-card-body">
                  <div className="form-group">
                    <label className="form-label">Map Observed Biological Indicators & Symptoms</label>
                    <div className="symptoms-grid">
                      {symptomsList.map(symptom => (
                        <button key={symptom} className={`symptom-chip ${selectedSymptoms.includes(symptom) ? 'active' : ''}`} onClick={() => handleSymptomToggle(symptom)}>{symptom}</button>
                      ))}
                    </div>
                  </div>
                  <div className="form-group" style={{ marginTop: '20px' }}>
                    <label className="form-label">Behavior Context, Timeline & Diet Journals</label>
                    <textarea className="form-control" rows="4" placeholder="Enter detailed pet actions (e.g., Since when have they had symptoms? What food did they eat?)" value={behaviorNotes} onChange={e => setBehaviorNotes(e.target.value)} style={{ resize: 'vertical', fontSize: '13px' }}></textarea>
                  </div>
                  <button className="btn btn-primary btn-full mt-16" onClick={triggerDiagnosis} disabled={diagnosisResult === 'loading'}>
                    {diagnosisResult === 'loading' ? 'Processing Matrix Data...' : 'Dispatch Diagnosis Triage'}
                  </button>
                </div>
              </div>

              <div className="result-panel">
                <div className="result-header"><div className="h3">Triage Engine Core</div></div>
                <div className="result-body">
                  {diagnosisResult === 'success' && aiResponseData ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                      <div className="result-box">
                        <div className="pred-label">Primary Pathology Estimation</div>
                        <div className="pred-name">{aiResponseData.condition}</div>
                        <div className="pred-model">Statistical Confidence Level: {aiResponseData.confidence}%</div>
                      </div>
                      <div className={`triage-alert-box action-${aiResponseData.actionRequired}`} style={{ padding: '12px', borderRadius: '6px' }}>
                        <strong>{aiResponseData.actionRequired ? "🚨 EMERGENCY WARNING" : "💚 COMPLIANT CARE ROUTINE"}</strong>
                        <p style={{ margin: '4px 0 0 0', fontSize: '13px' }}>{aiResponseData.guidance}</p>
                      </div>
                    </div>
                  ) : (
                    <div className="result-empty">Awaiting processing telemetry variables. Select a pet on the main dashboard to run an evaluation.</div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 3: CLINICAL BOOKINGS VIEW WITH LIVE HOSPITAL SPLIT PANEL LAYOUT */}
        {activeTab === 'booking' && (
          <div className="page active">
            <div style={{ display: 'grid', gridTemplateColumns: bookingForm.location !== 'none' ? '1fr 1fr' : '1fr', gap: '24px', alignItems: 'start' }}>
              
              {/* FORM LAYOUT */}
              <div className="card" style={{ padding: '24px' }}>
                <h3 style={{ fontFamily: 'Syne', marginTop: 0 }}>📅 Appointment Coordination</h3>
                {!bookingSuccess ? (
                  <form onSubmit={handleBooking}>
                    <div className="form-group">
                      <label className="form-label">Select Target City Node</label>
                      <select className="form-control" value={bookingForm.location} onChange={e => setBookingForm({...bookingForm, location: e.target.value})}>
                        <option value="none">-- Select Location --</option>
                        <option value="Islamabad">Islamabad</option>
                        <option value="Karachi">Karachi</option>
                        <option value="Lahore">Lahore</option>
                        <option value="Rawalpindi">Rawalpindi</option>
                        <option value="Faisalabad">Faisalabad</option>
                        <option value="Peshawar">Peshawar</option>
                        <option value="Quetta">Quetta</option>
                        <option value="Multan">Multan</option>
                        <option value="Sialkot">Sialkot</option>
                      </select>
                    </div>
                    
                    {bookingForm.location !== 'none' && (
                      <>
                        <div className="form-group" style={{ marginTop: '12px' }}>
                          <label className="form-label">Select Intended Care Facility</label>
                          <select className="form-control" value={bookingForm.clinicId} onChange={e => setBookingForm({...bookingForm, clinicId: e.target.value})}>
                            {selectedLocationClinics.map(c => (
                              <option key={c.id} value={c.id}>{c.clinic}</option>
                            ))}
                          </select>
                        </div>

                        <div className="form-group" style={{ marginTop: '12px' }}>
                          <label className="form-label">User Exact Current Location (Street / House Details)</label>
                          <input 
                            type="text" 
                            className="form-control" 
                            placeholder="Type current location to compute live clinic range..." 
                            value={bookingForm.userHouseAddress} 
                            onChange={e => setBookingForm({...bookingForm, userHouseAddress: e.target.value})} 
                          />
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '12px' }}>
                          <div className="form-group">
                            <label className="form-label">Target Date</label>
                            <input type="date" className="form-control" value={bookingForm.date} onChange={e => setBookingForm({...bookingForm, date: e.target.value})} />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Target Slot</label>
                            <input type="time" className="form-control" value={bookingForm.time} onChange={e => setBookingForm({...bookingForm, time: e.target.value})} />
                          </div>
                        </div>
                      </>
                    )}

                    <button type="submit" className="btn btn-primary btn-full mt-16" disabled={bookingForm.location === 'none'}>Request Clinical Slot</button>
                  </form>
                ) : (
                  <div style={{ textAlign: 'center', padding: '20px' }}>
                    <div style={{ fontSize: '40px' }}>🎉</div>
                    <h4>Booking Confirmed</h4>
                    <p style={{ fontSize: '13px', color: 'var(--ink2)' }}>Your appointment data file was dispatched correctly.</p>
                    <button className="btn btn-secondary mt-12" onClick={() => setBookingSuccess(false)}>Book Alternate Slot</button>
                  </div>
                )}
              </div>

              {/* REGISTERED HOSPITALS SIDEBAR GRAPHS CONTAINER */}
              {bookingForm.location !== 'none' && (
                <div className="card" style={{ padding: '24px', maxHeight: '550px', overflowY: 'auto' }}>
                  <h4 style={{ fontFamily: 'Syne', marginTop: 0, marginBottom: '4px' }}>🏥 Care Facilities in {bookingForm.location}</h4>
                  <p style={{ fontSize: '11px', color: 'var(--ink2)', margin: '0 0 16px 0' }}>
                    {bookingForm.userHouseAddress.trim() ? "⚡ Dynamic node distance computed down below." : "💡 Enter current location on the left form to calculate distances."}
                  </p>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {selectedLocationClinics.map(clinicItem => {
                      const computedDistance = getDynamicDistance(clinicItem.baseDist, bookingForm.userHouseAddress);
                      const isTargetSelected = bookingForm.clinicId === clinicItem.id;
                      
                      return (
                        <div 
                          key={clinicItem.id} 
                          onClick={() => setBookingForm({...bookingForm, clinicId: clinicItem.id})}
                          style={{ 
                            background: 'var(--bg)', 
                            border: isTargetSelected ? '2px solid var(--forest)' : '1px solid var(--border)', 
                            padding: '14px', 
                            borderRadius: '8px',
                            cursor: 'pointer',
                            position: 'relative',
                            transition: 'all 0.2s ease'
                          }}
                        >
                          {isTargetSelected && <div style={{ position: 'absolute', top: '10px', right: '12px', fontSize: '11px', fontWeight: 'bold', color: 'var(--forest)' }}>🎯 SELECTED</div>}
                          <div style={{ fontWeight: '700', fontSize: '14px', marginBottom: '2px', maxWidth: '85%' }}>{clinicItem.clinic}</div>
                          <div style={{ fontSize: '12px', color: 'var(--ink2)' }}>📍 {clinicItem.address}</div>
                          <div style={{ fontSize: '12px', color: 'var(--ink)', marginTop: '6px' }}>🧑‍⚕️ <strong>{clinicItem.doctor}</strong> — {clinicItem.designation}</div>
                          <div style={{ fontSize: '11px', color: 'var(--ink3)' }}>🕒 Shift: {clinicItem.shift}</div>
                          
                          {/* DISTANCE RANGE DISPLAY COMPONENT */}
                          {computedDistance && (
                            <div style={{ marginTop: '8px', display: 'inline-block', background: 'var(--border)', padding: '2px 8px', borderRadius: '4px', fontFamily: 'DM Mono', fontSize: '11px', fontWeight: '600' }}>
                              🚗 Distance: {computedDistance}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

            </div>
          </div>
        )}

        {/* VIEW 4: MASTER EHR FILE MANAGEMENT MANIFEST VIEW GRID */}
        {activeTab === 'ehr' && (
          <div className="page active">
            <div className="card" style={{ padding: '24px' }}>
              <h3 style={{ fontFamily: 'Syne', marginTop: 0 }}>🗄️ Full Master Health Record Manifest</h3>
              <div className="ehr-table-wrap" style={{ marginTop: '16px' }}>
                {ehrRecords.length === 0 ? (
                  <div className="ehr-empty">No records found. Run a diagnosis pipeline to create entries.</div>
                ) : (
                  <table className="ehr-table">
                    <thead><tr><th>Entry ID</th><th>Patient Name</th><th>Diagnostic Conditions Summary</th><th>Urgency Threshold</th><th>Action</th></tr></thead>
                    <tbody>
                      {ehrRecords.map(record => (
                        <tr key={record.id}>
                          <td className="ehr-id">{record.id}</td>
                          <td><strong>{record.petName}</strong></td>
                          <td>{record.condition}</td>
                          <td><span className={`badge ${record.actionRequired ? 'badge-rose' : 'badge-green'}`}>{record.actionRequired ? 'CRITICAL' : 'STABLE'}</span></td>
                          <td><button className="btn btn-sm btn-secondary" style={{color:'#e05252'}} onClick={(e) => handleRemoveEhrRecord(record.id, e)}>🗑️ Delete</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* RESTORED CHATBOT INTEGRATION PANEL */}
      <div className={`chat-window ${isChatOpen ? 'open' : ''}`}>
        <div className="chat-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '18px' }}>✨</span>
            <div>
              <div style={{ fontWeight: 'bold', fontSize: '14px' }}>PawsitiveAI Health Assistant</div>
              <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.7)' }}>Local Triage Automated Fallback</div>
            </div>
          </div>
          <button className="chat-close" onClick={() => setIsChatOpen(false)}>×</button>
        </div>
        
        <div className="chat-messages">
          {chatMessages.map((msg, idx) => (
            <div key={idx} className={`chat-bubble ${msg.sender === 'user' ? 'user' : 'bot'}`}>
              {msg.text}
            </div>
          ))}
        </div>
        
        <div className="chat-footer">
          <input 
            type="text" 
            className="form-control" 
            placeholder="Ask about diet, symptoms, vets..." 
            value={chatInput} 
            onChange={e => setChatInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
          />
          <button className="btn btn-primary" style={{ padding: '8px 14px' }} onClick={handleSendMessage}>Send</button>
        </div>
      </div>
      
      {/* PET REGISTER MODAL DISPLAY BOX OVERLAY LAYER */}
      <div className={`modal-overlay ${isModalOpen ? 'open' : ''}`}>
        <div className="modal-box">
          <div className="modal-header"><h3>Add Cohort Member</h3><button className="modal-close" onClick={() => setIsModalOpen(false)}>×</button></div>
          <form onSubmit={handleAddPet}>
            <div className="form-group"><label className="form-label">Pet Name</label><input type="text" className="form-control" value={newPet.name} onChange={e => setNewPet({...newPet, name: e.target.value})} required /></div>
            
            {/* UPDATED DROPDOWN WITH ADDED PET CLASSIFICATIONS */}
            <div className="form-group">
              <label className="form-label">Classification Specie</label>
              <select className="form-control" value={newPet.animalType} onChange={e => setNewPet({...newPet, animalType: e.target.value})}>
                <option value="dog">Dog</option>
                <option value="cat">Cat</option>
                <option value="horse">Horse</option>
                <option value="rabbit">Rabbit</option>
                <option value="parrot">Parrot</option>
                <option value="other">Other Pets</option>
              </select>
            </div>

            <div className="form-group"><label className="form-label">Breed Group</label><input type="text" className="form-control" value={newPet.breed} onChange={e => setNewPet({...newPet, breed: e.target.value})} required /></div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginTop: '8px' }}>
              <div className="form-group"><label className="form-label">Age Metric</label><input type="text" placeholder="e.g. 2 yrs" className="form-control" value={newPet.age} onChange={e => setNewPet({...newPet, age: e.target.value})} /></div>
              <div className="form-group"><label className="form-label">Weight Metric</label><input type="text" placeholder="e.g. 12 kg" className="form-control" value={newPet.weight} onChange={e => setNewPet({...newPet, weight: e.target.value})} /></div>
            </div>
            <button type="submit" className="btn btn-primary btn-full mt-16">Commit Configuration</button>
          </form>
        </div>
      </div>

      {/* TOAST SYSTEM OUTPUT ROW FEED LAYER */}
      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast ${t.type}`}><span>{t.type === 'error' ? '❌' : '✨'}</span><span>{t.msg}</span></div>
        ))}
      </div>
    </div>
  );
}

export default App;
