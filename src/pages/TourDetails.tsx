import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Clock, Users, MapPin, ArrowLeft, Check, Phone, Mail, Send 
} from 'lucide-react';
import { useTours } from '../context/TourContext';

type TourItineraryItem = {
  time: string;
  activity: string;
  description: string;
};

type TourDifficultyDetails = {
  level: string;
  fitness: string;
  terrain: string;
  elevation: string;
};

const parseStringList = (value: string | string[] | undefined, fallback: string[]) => {
  if (Array.isArray(value)) {
    return value;
  }

  if (typeof value === 'string' && value.trim()) {
    return value.split(/\s*[|,]\s*/).map((item) => item.trim()).filter(Boolean);
  }

  return fallback;
};

const parseItinerary = (
  value: string | unknown[] | undefined,
  fallback: TourItineraryItem[]
) => {
  if (Array.isArray(value)) {
    return value as TourItineraryItem[];
  }

  if (typeof value === 'string' && value.trim()) {
    try {
      const parsed = JSON.parse(value);
      if (Array.isArray(parsed)) {
        return parsed as TourItineraryItem[];
      }
    } catch {
      const timePattern =
        /\d{1,2}(?:[:.])\d{2}\s*(?:AM|PM)\s+-\s*/gi;
      const matches = [...value.matchAll(timePattern)];
      const items = matches.map((match, index) => {
        const start = (match.index ?? 0) + match[0].length;
        const end = matches[index + 1]?.index ?? value.length;
        const content = value.slice(start, end).trim().replace(/,\s*$/, '');
        const commaIndex = content.indexOf(',');
        const activity = commaIndex === -1
          ? content
          : content.slice(0, commaIndex).trim();
        const description = commaIndex === -1
          ? ''
          : content.slice(commaIndex + 1).trim();

        return {
          time: match[0].replace(/\s+-\s*$/, '').replace('.', ':'),
          activity,
          description,
        };
      }).filter((item) => item.activity);

      if (items.length > 0) {
        return items;
      }
    }
  }

  return fallback;
};

const parseDifficultyDetails = (
  value: string | Record<string, string> | undefined,
  fallback: TourDifficultyDetails
) => {
  if (value && typeof value === 'object') {
    return {
      level: value.level || fallback.level,
      fitness: value.fitness || fallback.fitness,
      terrain: value.terrain || fallback.terrain,
      elevation: value.elevation || fallback.elevation,
    };
  }

  if (typeof value === 'string' && value.trim()) {
    try {
      const parsed = JSON.parse(value) as Partial<TourDifficultyDetails>;
      return {
        level: parsed.level || fallback.level,
        fitness: parsed.fitness || fallback.fitness,
        terrain: parsed.terrain || fallback.terrain,
        elevation: parsed.elevation || fallback.elevation,
      };
    } catch (error) {
      const details = Object.fromEntries(
        value.split(/\s*;\s*/).map((item) => {
          const separatorIndex = item.indexOf(':');
          return separatorIndex === -1
            ? ['', '']
            : [item.slice(0, separatorIndex).trim(), item.slice(separatorIndex + 1).trim()];
        }).filter(([key]) => key)
      );

      if (Object.keys(details).length > 0) {
        return {
          level: details.level || fallback.level,
          fitness: details.fitness || fallback.fitness,
          terrain: details.terrain || fallback.terrain,
          elevation: details.elevation || fallback.elevation,
        };
      }

      console.error('Invalid difficulty_details data in tour spreadsheet:', error);
    }
  }

  return fallback;
};

const toNumber = (value: number | string | undefined, fallback: number) => {
  if (typeof value === 'number') {
    return value;
  }

  if (typeof value === 'string' && value.trim()) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  return fallback;
};

const formatPrice = (value: string | number | undefined) => {
  if (typeof value === 'number') {
    return `$${value}`;
  }

  if (typeof value === 'string' && value.trim()) {
    return value.trim().startsWith('$') ? value.trim() : `$${value.trim()}`;
  }

  return '$0';
};

const TourDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { tours: spreadsheetTours, loading } = useTours();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    country: '',
    groupSize: '',
    preferredDate: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errors, setErrors] = useState<{[key: string]: string}>({});
  const [countryQuery, setCountryQuery] = useState('');
  const [showCountrySuggestions, setShowCountrySuggestions] = useState(false);
  const [activeCountryIndex, setActiveCountryIndex] = useState(0);
  const [countryPhoneCode, setCountryPhoneCode] = useState('');

  // Country data with phone codes
  const countries = [
  { name: 'Afghanistan', code: 'AF', phone: '+93' },
  { name: 'Albania', code: 'AL', phone: '+355' },
  { name: 'Algeria', code: 'DZ', phone: '+213' },
  { name: 'Andorra', code: 'AD', phone: '+376' },
  { name: 'Angola', code: 'AO', phone: '+244' },
  { name: 'Antigua and Barbuda', code: 'AG', phone: '+1-268' },
  { name: 'Argentina', code: 'AR', phone: '+54' },
  { name: 'Armenia', code: 'AM', phone: '+374' },
  { name: 'Australia', code: 'AU', phone: '+61' },
  { name: 'Austria', code: 'AT', phone: '+43' },
  { name: 'Azerbaijan', code: 'AZ', phone: '+994' },
  { name: 'Bahamas', code: 'BS', phone: '+1-242' },
  { name: 'Bahrain', code: 'BH', phone: '+973' },
  { name: 'Bangladesh', code: 'BD', phone: '+880' },
  { name: 'Barbados', code: 'BB', phone: '+1-246' },
  { name: 'Belarus', code: 'BY', phone: '+375' },
  { name: 'Belgium', code: 'BE', phone: '+32' },
  { name: 'Belize', code: 'BZ', phone: '+501' },
  { name: 'Benin', code: 'BJ', phone: '+229' },
  { name: 'Bhutan', code: 'BT', phone: '+975' },
  { name: 'Bolivia', code: 'BO', phone: '+591' },
  { name: 'Bosnia and Herzegovina', code: 'BA', phone: '+387' },
  { name: 'Botswana', code: 'BW', phone: '+267' },
  { name: 'Brazil', code: 'BR', phone: '+55' },
  { name: 'Brunei', code: 'BN', phone: '+673' },
  { name: 'Bulgaria', code: 'BG', phone: '+359' },
  { name: 'Burkina Faso', code: 'BF', phone: '+226' },
  { name: 'Burundi', code: 'BI', phone: '+257' },
  { name: 'Cabo Verde', code: 'CV', phone: '+238' },
  { name: 'Cambodia', code: 'KH', phone: '+855' },
  { name: 'Cameroon', code: 'CM', phone: '+237' },
  { name: 'Canada', code: 'CA', phone: '+1' },
  { name: 'Central African Republic', code: 'CF', phone: '+236' },
  { name: 'Chad', code: 'TD', phone: '+235' },
  { name: 'Chile', code: 'CL', phone: '+56' },
  { name: 'China', code: 'CN', phone: '+86' },
  { name: 'Colombia', code: 'CO', phone: '+57' },
  { name: 'Comoros', code: 'KM', phone: '+269' },
  { name: 'Congo (Republic of the)', code: 'CG', phone: '+242' },
  { name: 'Congo (Democratic Republic of the)', code: 'CD', phone: '+243' },
  { name: 'Costa Rica', code: 'CR', phone: '+506' },
  { name: "Côte d'Ivoire", code: 'CI', phone: '+225' },
  { name: 'Croatia', code: 'HR', phone: '+385' },
  { name: 'Cuba', code: 'CU', phone: '+53' },
  { name: 'Cyprus', code: 'CY', phone: '+357' },
  { name: 'Czechia (Czech Republic)', code: 'CZ', phone: '+420' },
  { name: 'Denmark', code: 'DK', phone: '+45' },
  { name: 'Djibouti', code: 'DJ', phone: '+253' },
  { name: 'Dominica', code: 'DM', phone: '+1-767' },
  { name: 'Dominican Republic', code: 'DO', phone: '+1-809 / +1-829 / +1-849' },
  { name: 'Ecuador', code: 'EC', phone: '+593' },
  { name: 'Egypt', code: 'EG', phone: '+20' },
  { name: 'El Salvador', code: 'SV', phone: '+503' },
  { name: 'Equatorial Guinea', code: 'GQ', phone: '+240' },
  { name: 'Eritrea', code: 'ER', phone: '+291' },
  { name: 'Estonia', code: 'EE', phone: '+372' },
  { name: 'Eswatini', code: 'SZ', phone: '+268' },
  { name: 'Ethiopia', code: 'ET', phone: '+251' },
  { name: 'Fiji', code: 'FJ', phone: '+679' },
  { name: 'Finland', code: 'FI', phone: '+358' },
  { name: 'France', code: 'FR', phone: '+33' },
  { name: 'Gabon', code: 'GA', phone: '+241' },
  { name: 'Gambia', code: 'GM', phone: '+220' },
  { name: 'Georgia', code: 'GE', phone: '+995' },
  { name: 'Germany', code: 'DE', phone: '+49' },
  { name: 'Ghana', code: 'GH', phone: '+233' },
  { name: 'Greece', code: 'GR', phone: '+30' },
  { name: 'Grenada', code: 'GD', phone: '+1-473' },
  { name: 'Guatemala', code: 'GT', phone: '+502' },
  { name: 'Guinea', code: 'GN', phone: '+224' },
  { name: 'Guinea-Bissau', code: 'GW', phone: '+245' },
  { name: 'Guyana', code: 'GY', phone: '+592' },
  { name: 'Haiti', code: 'HT', phone: '+509' },
  { name: 'Holy See (Vatican City)', code: 'VA', phone: '+379 / +39' },
  { name: 'Honduras', code: 'HN', phone: '+504' },
  { name: 'Hong Kong', code: 'HK', phone: '+852' },
  { name: 'Hungary', code: 'HU', phone: '+36' },
  { name: 'Iceland', code: 'IS', phone: '+354' },
  { name: 'India', code: 'IN', phone: '+91' },
  { name: 'Indonesia', code: 'ID', phone: '+62' },
  { name: 'Iran', code: 'IR', phone: '+98' },
  { name: 'Iraq', code: 'IQ', phone: '+964' },
  { name: 'Ireland', code: 'IE', phone: '+353' },
  { name: 'Israel', code: 'IL', phone: '+972' },
  { name: 'Italy', code: 'IT', phone: '+39' },
  { name: 'Jamaica', code: 'JM', phone: '+1-876' },
  { name: 'Japan', code: 'JP', phone: '+81' },
  { name: 'Jordan', code: 'JO', phone: '+962' },
  { name: 'Kazakhstan', code: 'KZ', phone: '+7' },
  { name: 'Kenya', code: 'KE', phone: '+254' },
  { name: 'Kiribati', code: 'KI', phone: '+686' },
  { name: 'Korea (North)', code: 'KP', phone: '+850' },
  { name: 'Korea (South)', code: 'KR', phone: '+82' },
  { name: 'Kosovo', code: 'XK', phone: '+383' },
  { name: 'Kuwait', code: 'KW', phone: '+965' },
  { name: 'Kyrgyzstan', code: 'KG', phone: '+996' },
  { name: 'Laos', code: 'LA', phone: '+856' },
  { name: 'Latvia', code: 'LV', phone: '+371' },
  { name: 'Lebanon', code: 'LB', phone: '+961' },
  { name: 'Lesotho', code: 'LS', phone: '+266' },
  { name: 'Liberia', code: 'LR', phone: '+231' },
  { name: 'Libya', code: 'LY', phone: '+218' },
  { name: 'Liechtenstein', code: 'LI', phone: '+423' },
  { name: 'Lithuania', code: 'LT', phone: '+370' },
  { name: 'Luxembourg', code: 'LU', phone: '+352' },
  { name: 'Macao', code: 'MO', phone: '+853' },
  { name: 'Madagascar', code: 'MG', phone: '+261' },
  { name: 'Malawi', code: 'MW', phone: '+265' },
  { name: 'Malaysia', code: 'MY', phone: '+60' },
  { name: 'Maldives', code: 'MV', phone: '+960' },
  { name: 'Mali', code: 'ML', phone: '+223' },
  { name: 'Malta', code: 'MT', phone: '+356' },
  { name: 'Marshall Islands', code: 'MH', phone: '+692' },
  { name: 'Mauritania', code: 'MR', phone: '+222' },
  { name: 'Mauritius', code: 'MU', phone: '+230' },
  { name: 'Mexico', code: 'MX', phone: '+52' },
  { name: 'Micronesia', code: 'FM', phone: '+691' },
  { name: 'Moldova', code: 'MD', phone: '+373' },
  { name: 'Monaco', code: 'MC', phone: '+377' },
  { name: 'Mongolia', code: 'MN', phone: '+976' },
  { name: 'Montenegro', code: 'ME', phone: '+382' },
  { name: 'Morocco', code: 'MA', phone: '+212' },
  { name: 'Mozambique', code: 'MZ', phone: '+258' },
  { name: 'Myanmar', code: 'MM', phone: '+95' },
  { name: 'Namibia', code: 'NA', phone: '+264' },
  { name: 'Nauru', code: 'NR', phone: '+674' },
  { name: 'Nepal', code: 'NP', phone: '+977' },
  { name: 'Netherlands', code: 'NL', phone: '+31' },
  { name: 'New Zealand', code: 'NZ', phone: '+64' },
  { name: 'Nicaragua', code: 'NI', phone: '+505' },
  { name: 'Niger', code: 'NE', phone: '+227' },
  { name: 'Nigeria', code: 'NG', phone: '+234' },
  { name: 'North Macedonia', code: 'MK', phone: '+389' },
  { name: 'Norway', code: 'NO', phone: '+47' },
  { name: 'Oman', code: 'OM', phone: '+968' },
  { name: 'Pakistan', code: 'PK', phone: '+92' },
  { name: 'Palau', code: 'PW', phone: '+680' },
  { name: 'Palestine', code: 'PS', phone: '+970' },
  { name: 'Panama', code: 'PA', phone: '+507' },
  { name: 'Papua New Guinea', code: 'PG', phone: '+675' },
  { name: 'Paraguay', code: 'PY', phone: '+595' },
  { name: 'Peru', code: 'PE', phone: '+51' },
  { name: 'Philippines', code: 'PH', phone: '+63' },
  { name: 'Poland', code: 'PL', phone: '+48' },
  { name: 'Portugal', code: 'PT', phone: '+351' },
  { name: 'Puerto Rico', code: 'PR', phone: '+1-787 / +1-939' },
  { name: 'Qatar', code: 'QA', phone: '+974' },
  { name: 'Romania', code: 'RO', phone: '+40' },
  { name: 'Russia', code: 'RU', phone: '+7' },
  { name: 'Rwanda', code: 'RW', phone: '+250' },
  { name: 'Saint Kitts and Nevis', code: 'KN', phone: '+1-869' },
  { name: 'Saint Lucia', code: 'LC', phone: '+1-758' },
  { name: 'Saint Vincent and the Grenadines', code: 'VC', phone: '+1-784' },
  { name: 'Samoa', code: 'WS', phone: '+685' },
  { name: 'San Marino', code: 'SM', phone: '+378' },
  { name: 'Sao Tome and Principe', code: 'ST', phone: '+239' },
  { name: 'Saudi Arabia', code: 'SA', phone: '+966' },
  { name: 'Senegal', code: 'SN', phone: '+221' },
  { name: 'Serbia', code: 'RS', phone: '+381' },
  { name: 'Seychelles', code: 'SC', phone: '+248' },
  { name: 'Sierra Leone', code: 'SL', phone: '+232' },
  { name: 'Singapore', code: 'SG', phone: '+65' },
  { name: 'Slovakia', code: 'SK', phone: '+421' },
  { name: 'Slovenia', code: 'SI', phone: '+386' },
  { name: 'Solomon Islands', code: 'SB', phone: '+677' },
  { name: 'Somalia', code: 'SO', phone: '+252' },
  { name: 'South Africa', code: 'ZA', phone: '+27' },
  { name: 'South Sudan', code: 'SS', phone: '+211' },
  { name: 'Spain', code: 'ES', phone: '+34' },
  { name: 'Sri Lanka', code: 'LK', phone: '+94' },
  { name: 'Sudan', code: 'SD', phone: '+249' },
  { name: 'Suriname', code: 'SR', phone: '+597' },
  { name: 'Sweden', code: 'SE', phone: '+46' },
  { name: 'Switzerland', code: 'CH', phone: '+41' },
  { name: 'Syria', code: 'SY', phone: '+963' },
  { name: 'Taiwan', code: 'TW', phone: '+886' },
  { name: 'Tajikistan', code: 'TJK', phone: '+992' },
  { name: 'Tanzania', code: 'TZ', phone: '+255' },
  { name: 'Thailand', code: 'TH', phone: '+66' },
  { name: 'Timor-Leste', code: 'TL', phone: '+670' },
  { name: 'Togo', code: 'TG', phone: '+228' },
  { name: 'Tonga', code: 'TO', phone: '+676' },
  { name: 'Trinidad and Tobago', code: 'TT', phone: '+1-868' },
  { name: 'Tunisia', code: 'TN', phone: '+216' },
  { name: 'Turkey', code: 'TR', phone: '+90' },
  { name: 'Turkmenistan', code: 'TM', phone: '+993' },
  { name: 'Tuvalu', code: 'TV', phone: '+688' },
  { name: 'Uganda', code: 'UG', phone: '+256' },
  { name: 'Ukraine', code: 'UA', phone: '+380' },
  { name: 'United Arab Emirates', code: 'AE', phone: '+971' },
  { name: 'United Kingdom', code: 'GB', phone: '+44' },
  { name: 'United States', code: 'US', phone: '+1' },
  ];

  const filteredCountries = countries.filter((country) =>
    country.name.toLowerCase().includes(countryQuery.trim().toLowerCase())
  ).slice(0, 8);

  const selectCountry = (country: typeof countries[number]) => {
    setCountryQuery(country.name);
    setCountryPhoneCode(country.phone);
    setFormData((prev) => ({ ...prev, country: country.name }));
    setErrors((prev) => ({ ...prev, country: '' }));
    setShowCountrySuggestions(false);
  };


  useEffect(() => {
    // Scroll to top when component mounts or tour ID changes
    window.scrollTo(0, 0);
    
    // Animation on scroll
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, observerOptions);

    const animatedElements = document.querySelectorAll('.fade-in, .slide-in-left, .slide-in-right');
    animatedElements.forEach(el => observer.observe(el));

    return () => observer.disconnect();
  }, [id]); // Add id as dependency to scroll to top when tour changes

  // Validation functions
  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const getPhoneError = (value: string): string => {
    const trimmedValue = value.trim();
    const digitCount = trimmedValue.replace(/\D/g, '').length;

    if (!trimmedValue) {
      return 'This field is required';
    }

    if (!/^[0-9\s-]+$/.test(trimmedValue)) {
      return 'Use digits, spaces, or hyphens only';
    }

    if (digitCount < 6 || digitCount > 15) {
      return 'Enter a valid number with 6 to 15 digits';
    }

    return '';
  };

  const validateForm = (): boolean => {
    const newErrors: {[key: string]: string} = {};

    // Required field validations
    if (!formData.name.trim()) {
      newErrors.name = 'This field is required';
    }

    // Enhanced email validation with clearer messages
    if (!formData.email.trim()) {
      newErrors.email = 'This field is required';
    } else if (formData.email.trim().length < 5) {
      newErrors.email = 'Email address is too short';
    } else if (!formData.email.includes('@')) {
      newErrors.email = 'Email must contain @ symbol';
    } else if (!formData.email.includes('.')) {
      newErrors.email = 'Email must contain a domain';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    const phoneError = getPhoneError(formData.phone);
    if (phoneError) {
      newErrors.phone = phoneError;
    }

    if (!formData.country) {
      newErrors.country = 'This field is required';
    }

    if (!formData.groupSize) {
      newErrors.groupSize = 'This field is required';
    }

    if (!formData.preferredDate) {
      newErrors.preferredDate = 'This field is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Real-time validation for required fields
    if (name === 'name') {
      if (!value.trim()) {
        setErrors(prev => ({ ...prev, name: 'This field is required' }));
      } else {
        setErrors(prev => ({ ...prev, name: '' }));
      }
    }

    if (name === 'phone') {
      setErrors(prev => ({ ...prev, phone: getPhoneError(value) }));
    }

    if (name === 'groupSize') {
      if (!value) {
        setErrors(prev => ({ ...prev, groupSize: 'This field is required' }));
      } else {
        setErrors(prev => ({ ...prev, groupSize: '' }));
      }
    }

    if (name === 'preferredDate') {
      if (!value) {
        setErrors(prev => ({ ...prev, preferredDate: 'This field is required' }));
      } else {
        setErrors(prev => ({ ...prev, preferredDate: '' }));
      }
    }

    // Real-time email validation
    if (name === 'email') {
      if (!value.trim()) {
        setErrors(prev => ({ ...prev, email: 'This field is required' }));
      } else if (value.trim().length < 5) {
        setErrors(prev => ({ ...prev, email: 'Email address is too short' }));
      } else if (!value.includes('@')) {
        setErrors(prev => ({ ...prev, email: 'Email must contain @ symbol' }));
      } else if (!value.includes('.')) {
        setErrors(prev => ({ ...prev, email: 'Email must contain a domain' }));
      } else if (!validateEmail(value)) {
        setErrors(prev => ({ ...prev, email: 'Please enter a valid email address' }));
      } else {
        setErrors(prev => ({ ...prev, email: '' }));
      }
    }

  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate form before submission
    if (!validateForm()) {
      return;
    }
    
    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      // Calculate pricing info for submission
      const pricingInfo = formData.groupSize ? calculateTotalCost(tour?.price || '$0', formData.groupSize) : null;
      
      // Prepare data for Google Sheets
      const submissionData = {
        timestamp: new Date().toISOString(),
        name: formData.name,
        email: formData.email,
        phone: formData.phone.trim()
          ? `${countryPhoneCode} ${formData.phone.trim()}`
          : 'Not provided',
        country: formData.country || 'Not specified',
        tourName: tour?.name || 'Unknown Tour',
        groupSize: formData.groupSize || 'Not specified',
        preferredDate: formData.preferredDate || 'Not specified',
        message: formData.message || 'No additional message',
        totalCost: pricingInfo ? `$${pricingInfo.discountedTotal.toFixed(0)}` : 'Not calculated',
        discount: pricingInfo && pricingInfo.discount > 0 ? `${pricingInfo.discount}%` : 'No discount',
        pricePerPerson: pricingInfo ? `$${pricingInfo.pricePerPerson.toFixed(0)}` : tour?.price || 'Unknown'
      };

      // Replace this URL with your Google Apps Script web app URL
      const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbw6k_STSNcKQSsNFEe38OjV_rI72PfTs6cECGbdNwV1sXCDTJJqZ31dxi3x5xtkxe4T/exec';
      
      await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors', // Required for Google Apps Script
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(submissionData)
      });

      // Since we're using no-cors mode, we can't read the response
      // We'll assume success if no error is thrown
      setSubmitStatus('success');
      
      // Reset form
      setFormData({
        name: '',
        email: '',
        phone: '',
        country: '',
        groupSize: '',
        preferredDate: '',
        message: ''
      });
      setCountryQuery('');
      setCountryPhoneCode('');

    } catch (error) {
      console.error('Error submitting form:', error);
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const scrollToBookingForm = () => {
    const bookingForm = document.getElementById('booking-form');
    if (bookingForm) {
      bookingForm.scrollIntoView({ 
        behavior: 'smooth',
        block: 'start'
      });
    }
  };

  // Calculate total cost based on group size and discount
  const calculateTotalCost = (basePrice: string | number, groupSize: string) => {
    const price = typeof basePrice === 'number'
      ? basePrice
      : Number.parseInt(basePrice.replace('$', ''), 10);
    let numPeople = 0;
    let discount = 0;

    switch (groupSize) {
      case '1':
        numPeople = 1;
        discount = 0;
        break;
      case '2':
        numPeople = 2;
        discount = 5; // 5% for 2 people
        break;
      case '3':
        numPeople = 3;
        discount = 10; // 10% for 3 people
        break;
      case '4':
        numPeople = 4;
        discount = 15; // 15% for 4 people
        break;
      default:
        return null;
    }

    const discountedPrice = price * (1 - discount / 100);
    const totalCost = discountedPrice * numPeople;
    
    return {
      originalTotal: price * numPeople,
      discountedTotal: totalCost,
      discount: discount,
      pricePerPerson: discountedPrice,
      numPeople: numPeople
    };
  };

  // Complete tour data for all tours
  const fallbackTours = {
    '1': {
      id: 1,
      name: "Idalgashinna",
      duration: "1 day",
      difficulty: "Easy",
      price: "$100",
      originalPrice: "$120",
      image: "https://images.pexels.com/photos/417074/pexels-photo-417074.jpeg?auto=compress&cs=tinysrgb&w=1200&h=600&fit=crop",
      gallery: [
        "https://images.pexels.com/photos/417074/pexels-photo-417074.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&fit=crop",
        "https://images.pexels.com/photos/1793035/pexels-photo-1793035.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&fit=crop",
        "https://images.pexels.com/photos/1029604/pexels-photo-1029604.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&fit=crop"
      ],
      rating: 5,
      reviews: 89,
      maxPeople: 4,
      location: "Idalgashinna, Haputale",
      description: "Ride through misty forests and mountain ridges on an unforgettable eco-bike journey to scenic Idalgashinna. This full-day adventure takes you through some of Sri Lanka's most pristine hill country landscapes, combining the thrill of e-biking with the serenity of mountain picnicking.",
      highlights: [
        "Mountain railway views",
        "Scenic picnic spot",
        "Tea plantation trails",
        "Historic railway bridge",
        "Misty forest paths",
        "Panoramic valley views"
      ],
      includes: [
        "Premium e-bike rental",
        "Safety helmet and gear",
        "Professional English-speaking guide",
        "Gourmet picnic lunch",
        "Refreshments and snacks",
        "Photography assistance",
        "First aid kit and emergency support",
        "Waterproof bags for belongings"
      ],
     
      whatToBring: [
        "Comfortable clothing and closed shoes",
        "Sunscreen and sunglasses",
        "Camera or smartphone",
        "Light jacket for mountain weather",
        "Personal medications if needed"
      ],
      difficulty_details: {
        level: "Easy",
        fitness: "Basic fitness required",
        terrain: "Mixed mountain paths and roads",
        elevation: "Moderate climbs with e-bike assistance"
      }
    },
    '2': {
      id: 2,
      name: "Bambaragala Pathana",
      duration: "1 day",
      difficulty: "Moderate",
      price: "$100",
      image: "https://images.pexels.com/photos/1029604/pexels-photo-1029604.jpeg?auto=compress&cs=tinysrgb&w=1200&h=600&fit=crop",
      gallery: [
        "https://images.pexels.com/photos/1029604/pexels-photo-1029604.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&fit=crop",
        "https://images.pexels.com/photos/417074/pexels-photo-417074.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&fit=crop",
        "https://images.pexels.com/photos/1271619/pexels-photo-1271619.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&fit=crop"
      ],
      rating: 5,
      reviews: 124,
      maxPeople: 4,
      location: "Bambaragala Pathana, Haputale",
      description: "Pedal through grassy plains and wide-open skies — Bambaragala Pathana offers raw beauty and peaceful escapes. This unique tour takes you to one of Sri Lanka's most distinctive landscapes, where rolling grasslands meet endless horizons.",
      highlights: [
        "Grassy plains exploration",
        "Open sky panoramas",
        "Peaceful landscapes",
        "Photography opportunities",
        "Wildlife spotting",
        "Sunset viewing point"
      ],
      includes: [
        "Premium e-bike rental",
        "Safety helmet and gear",
        "Professional English-speaking guide",
        "Gourmet picnic lunch",
        "Refreshments and snacks",
        "Photography assistance",
        "First aid kit and emergency support",
        "Binoculars for wildlife viewing"
      ],
    
      whatToBring: [
        "Comfortable clothing and closed shoes",
        "Sunscreen and hat",
        "Camera with extra batteries",
        "Light jacket for evening",
        "Personal medications if needed"
      ],
      difficulty_details: {
        level: "Moderate",
        fitness: "Good fitness recommended",
        terrain: "Grassland paths and some rocky sections",
        elevation: "Some challenging climbs"
      }
    },
    '3': {
      id: 3,
      name: "Lipton's Seat",
      duration: "1 day",
      difficulty: "Easy",
      price: "$100",
      image: "https://images.pexels.com/photos/1793035/pexels-photo-1793035.jpeg?auto=compress&cs=tinysrgb&w=1200&h=600&fit=crop",
      gallery: [
        "https://images.pexels.com/photos/1793035/pexels-photo-1793035.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&fit=crop",
        "https://images.pexels.com/photos/417074/pexels-photo-417074.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&fit=crop",
        "https://images.pexels.com/photos/1029604/pexels-photo-1029604.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&fit=crop"
      ],
      rating: 5,
      reviews: 156,
      maxPeople: 4,
      location: "Lipton's Seat, Haputale",
      description: "Cycle the legendary trail Sir Lipton once walked — now with pedal-assist ease and panoramic tea estate views. This historic route offers breathtaking 360-degree views and takes you through the heart of Ceylon tea country.",
      highlights: [
        "360° mountain views",
        "Tea estate exploration",
        "Historic significance",
        "Panoramic viewpoints",
        "Tea factory visit",
        "Sir Lipton's legacy"
      ],
      includes: [
        "Premium e-bike rental",
        "Safety helmet and gear",
        "Professional English-speaking guide",
        "Gourmet picnic lunch",
        "Tea tasting session",
        "Photography assistance",
        "First aid kit and emergency support",
        "Historical commentary"
      ],
      itinerary: [
        {
          time: "6:30 AM",
          activity: "Early start from base",
          description: "Catch the best morning light"
        },
        {
          time: "7:00 AM",
          activity: "Ride to Lipton's Seat",
          description: "Scenic route through tea estates"
        },
        {
          time: "9:00 AM",
          activity: "Reach Lipton's Seat",
          description: "360° panoramic views"
        },
        {
          time: "11:00 AM",
          activity: "Tea estate tour",
          description: "Learn about tea production"
        },
        {
          time: "1:00 PM",
          activity: "Picnic with a view",
          description: "Lunch overlooking tea valleys"
        },
        {
          time: "3:00 PM",
          activity: "Tea factory visit",
          description: "See tea processing in action"
        },
        {
          time: "4:30 PM",
          activity: "Return journey",
          description: "Different route back"
        },
        {
          time: "6:00 PM",
          activity: "Tour completion",
          description: "Return to base"
        }
      ],
      whatToBring: [
        "Comfortable clothing and closed shoes",
        "Sunscreen and sunglasses",
        "Camera for panoramic shots",
        "Light jacket for mountain weather",
        "Personal medications if needed"
      ],
      difficulty_details: {
        level: "Easy",
        fitness: "Basic fitness sufficient",
        terrain: "Well-maintained paths and roads",
        elevation: "Gentle climbs with e-bike assistance"
      }
    },
    // Short tours data
    '4': {
      id: 4,
      name: "Haputale",
      duration: "2 Hours",
      difficulty: "Easy",
      price: "$20",
      image: "https://images.pexels.com/photos/417074/pexels-photo-417074.jpeg?auto=compress&cs=tinysrgb&w=1200&h=600&fit=crop",
      gallery: [
        "https://images.pexels.com/photos/417074/pexels-photo-417074.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&fit=crop",
        "https://images.pexels.com/photos/1793035/pexels-photo-1793035.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&fit=crop"
      ],
      rating: 4,
      reviews: 45,
      maxPeople: 4,
      location: "Haputale Town",
      description: "A quick exploration of Haputale town and surrounding areas. Perfect for those who want to get a taste of hill country life and local culture.",
      highlights: ["Town exploration", "Local markets", "Quick adventure", "Cultural insights"],
      includes: ["E-bike rental", "Helmet", "Guide"],
     
      whatToBring: ["Comfortable clothes", "Camera", "Water bottle"],
      difficulty_details: {
        level: "Easy",
        fitness: "Minimal fitness required",
        terrain: "Town roads and paths",
        elevation: "Flat terrain mostly"
      }
    },
    '5': {
      id: 5,
      name: "Ohiya",
      duration: "3hr",
      difficulty: "Moderate",
      price: "$25",
      image: "https://images.pexels.com/photos/1793035/pexels-photo-1793035.jpeg?auto=compress&cs=tinysrgb&w=1200&h=600&fit=crop",
      gallery: [
        "https://images.pexels.com/photos/1793035/pexels-photo-1793035.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&fit=crop",
        "https://images.pexels.com/photos/417074/pexels-photo-417074.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&fit=crop"
      ],
      rating: 4,
      reviews: 32,
      maxPeople: 4,
      location: "Ohiya",
      description: "Explore the beautiful Ohiya area with stunning mountain vistas and fresh mountain air.",
      highlights: ["Mountain views", "Fresh air", "Scenic trails", "Nature photography"],
      includes: ["E-bike rental", "Helmet", "Guide", "Refreshments"],
      itinerary: [
        {
          time: "8:00 AM",
          activity: "Departure to Ohiya",
          description: "Scenic ride to starting point"
        },
        {
          time: "9:00 AM",
          activity: "Mountain trail exploration",
          description: "Ride through scenic paths"
        },
        {
          time: "10:30 AM",
          activity: "Refreshment break",
          description: "Enjoy snacks with views"
        },
        {
          time: "11:00 AM",
          activity: "Return journey",
          description: "Back to base"
        }
      ],
      whatToBring: ["Warm clothes", "Camera", "Sunglasses"],
      difficulty_details: {
        level: "Moderate",
        fitness: "Basic fitness needed",
        terrain: "Mountain trails",
        elevation: "Some uphill sections"
      }
    },
    '6': {
      id: 6,
      name: "Ravana Ella",
      duration: "1hr",
      difficulty: "Easy",
      price: "$15",
      image: "https://images.pexels.com/photos/1029604/pexels-photo-1029604.jpeg?auto=compress&cs=tinysrgb&w=1200&h=600&fit=crop",
      gallery: [
        "https://images.pexels.com/photos/1029604/pexels-photo-1029604.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&fit=crop"
      ],
      rating: 5,
      reviews: 67,
      maxPeople: 4,
      location: "Ravana Ella",
      description: "A short and sweet ride to the famous Ravana Ella waterfall. Perfect for a quick nature escape.",
      highlights: ["Waterfall views", "Quick escape", "Easy ride", "Photo opportunities"],
      includes: ["E-bike rental", "Helmet", "Guide"],
      
      whatToBring: ["Camera", "Comfortable shoes"],
      difficulty_details: {
        level: "Easy",
        fitness: "Very basic fitness",
        terrain: "Easy paths",
        elevation: "Minimal elevation"
      }
    },
    '7': {
      id: 7,
      name: "Nildiya Pokuna Ride and Visit",
      duration: "4hr 35min",
      difficulty: "Moderate",
      price: "$28",
      image: "https://images.pexels.com/photos/1271619/pexels-photo-1271619.jpeg?auto=compress&cs=tinysrgb&w=1200&h=600&fit=crop",
      gallery: [
        "https://images.pexels.com/photos/1271619/pexels-photo-1271619.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&fit=crop",
        "https://images.pexels.com/photos/1029604/pexels-photo-1029604.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&fit=crop"
      ],
      rating: 4,
      reviews: 28,
      maxPeople: 4,
      location: "Nildiya Pokuna",
      description: "Visit the beautiful Nildiya Pokuna natural pool with swimming opportunities and nature exploration.",
      highlights: ["Natural pool", "Swimming", "Nature exploration", "Peaceful environment"],
      includes: ["E-bike rental", "Helmet", "Guide", "Light snacks"],
      itinerary: [
        {
          time: "8:00 AM",
          activity: "Journey to Nildiya Pokuna",
          description: "Scenic ride through nature"
        },
        {
          time: "10:00 AM",
          activity: "Natural pool visit",
          description: "Swimming and relaxation"
        },
        {
          time: "11:30 AM",
          activity: "Light snacks",
          description: "Refreshments by the pool"
        },
        {
          time: "12:30 PM",
          activity: "Return journey",
          description: "Back to base"
        }
      ],
      whatToBring: ["Swimming clothes", "Towel", "Sunscreen", "Camera"],
      difficulty_details: {
        level: "Moderate",
        fitness: "Good fitness recommended",
        terrain: "Mixed terrain with some challenges",
        elevation: "Moderate climbs"
      }
    },
    '8': {
      id: 8,
      name: "Diyaluma Waterfall",
      duration: "2hr 20min",
      difficulty: "Moderate",
      price: "$26",
      originalPrice: "$30",
      image: "https://images.pexels.com/photos/1029604/pexels-photo-1029604.jpeg?auto=compress&cs=tinysrgb&w=1200&h=600&fit=crop",
      gallery: [
        "https://images.pexels.com/photos/1029604/pexels-photo-1029604.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&fit=crop",
        "https://images.pexels.com/photos/417074/pexels-photo-417074.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&fit=crop"
      ],
      rating: 5,
      reviews: 89,
      maxPeople: 4,
      location: "Diyaluma Falls",
      description: "Experience Sri Lanka's second tallest waterfall with natural swimming pools and adventure opportunities.",
      highlights: ["Tallest waterfall", "Swimming pools", "Adventure", "Spectacular views"],
      includes: ["E-bike rental", "Helmet", "Guide", "Refreshments"],
      itinerary: [
        {
          time: "9:00 AM",
          activity: "Ride to Diyaluma",
          description: "Journey to the waterfall"
        },
        {
          time: "10:00 AM",
          activity: "Waterfall exploration",
          description: "Swimming and photography"
        },
        {
          time: "11:00 AM",
          activity: "Refreshment break",
          description: "Snacks with waterfall views"
        },
        {
          time: "11:20 AM",
          activity: "Return journey",
          description: "Back to base"
        }
      ],
      whatToBring: ["Swimming gear", "Towel", "Camera", "Grip shoes"],
      difficulty_details: {
        level: "Moderate",
        fitness: "Good fitness needed",
        terrain: "Rocky and challenging paths",
        elevation: "Significant climbs"
      }
    },
    '9': {
      id: 9,
      name: "Tea Factory and Dova Temple",
      duration: "2hr 20min",
      difficulty: "Easy",
      price: "$19",
      originalPrice: "$23",
      image: "https://images.pexels.com/photos/1793035/pexels-photo-1793035.jpeg?auto=compress&cs=tinysrgb&w=1200&h=600&fit=crop",
      gallery: [
        "https://images.pexels.com/photos/1793035/pexels-photo-1793035.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&fit=crop",
        "https://images.pexels.com/photos/417074/pexels-photo-417074.jpeg?auto=compress&cs=tinysrgb&w=600&h=400&fit=crop"
      ],
      rating: 4,
      reviews: 54,
      maxPeople: 4,
      location: "Tea Factory & Dova Temple",
      description: "Combine tea culture with spiritual heritage in this cultural mini picnic that showcases both industrial and religious aspects of hill country life.",
      highlights: ["Tea factory tour", "Temple visit", "Cultural experience", "Tea tasting"],
      includes: ["E-bike rental", "Helmet", "Guide", "Tea tasting"],
      itinerary: [
        {
          time: "9:00 AM",
          activity: "Tea factory visit",
          description: "Learn about tea processing"
        },
        {
          time: "10:00 AM",
          activity: "Tea tasting session",
          description: "Sample different tea varieties"
        },
        {
          time: "10:30 AM",
          activity: "Dova Temple visit",
          description: "Explore spiritual heritage"
        },
        {
          time: "11:20 AM",
          activity: "Return to base",
          description: "End of cultural tour"
        }
      ],
      whatToBring: ["Respectful clothing for temple", "Camera", "Comfortable shoes"],
      difficulty_details: {
        level: "Easy",
        fitness: "Basic fitness sufficient",
        terrain: "Easy roads and paths",
        elevation: "Minimal elevation changes"
      }
    }
  };

  const fallbackTour = fallbackTours[id as keyof typeof fallbackTours];
  const spreadsheetTour = spreadsheetTours.find((item) => String(item.id) === id);

  if (spreadsheetTour && !spreadsheetTour.available) {
    return (
      <div style={{ paddingTop: '80px', textAlign: 'center', padding: '4rem 2rem' }}>
        <h1>Tour Currently Unavailable</h1>
        <p>This tour is not currently available. Please view our other picnics.</p>
        <Link to="/tours" className="btn btn-primary">
          View Available Tours
        </Link>
      </div>
    );
  }

  if (loading && !spreadsheetTour) {
    return (
      <div style={{ paddingTop: '80px', textAlign: 'center', padding: '4rem 2rem' }}>
        <h1>Loading tour...</h1>
      </div>
    );
  }

  if (!spreadsheetTour && !fallbackTour) {
    return (
      <div style={{ paddingTop: '80px', textAlign: 'center', padding: '4rem 2rem' }}>
        <h1>Tour Not Found</h1>
        <p>The tour you're looking for doesn't exist.</p>
        <Link to="/tours" className="btn btn-primary">
          View All Tours
        </Link>
      </div>
    );
  }

  const tour = {
    id: spreadsheetTour?.id ?? fallbackTour?.id ?? id,
    name: spreadsheetTour?.name || fallbackTour?.name || 'Tour',
    duration: spreadsheetTour?.duration || fallbackTour?.duration || '',
    difficulty: spreadsheetTour?.difficulty || fallbackTour?.difficulty || '',
    price: formatPrice(spreadsheetTour?.price ?? fallbackTour?.price),
    originalPrice: spreadsheetTour?.originalPrice !== undefined
      ? formatPrice(spreadsheetTour.originalPrice)
      : fallbackTour?.originalPrice !== undefined
        ? formatPrice(fallbackTour.originalPrice)
        : undefined,
    image: spreadsheetTour?.image || fallbackTour?.image || '',
    gallery: parseStringList(spreadsheetTour?.gallery, fallbackTour?.gallery || []),
    rating: toNumber(spreadsheetTour?.rating, fallbackTour?.rating || 0),
    reviews: toNumber(spreadsheetTour?.reviews, fallbackTour?.reviews || 0),
    maxPeople: toNumber(spreadsheetTour?.maxPeople, fallbackTour?.maxPeople || 0),
    location: spreadsheetTour?.location || fallbackTour?.location || '',
    description: spreadsheetTour?.description || fallbackTour?.description || '',
    highlights: parseStringList(spreadsheetTour?.highlights, fallbackTour?.highlights || []),
    includes: parseStringList(spreadsheetTour?.includes, fallbackTour?.includes || []),
    itinerary: parseItinerary(spreadsheetTour?.itinerary, fallbackTour?.itinerary || []),
    whatToBring: parseStringList(spreadsheetTour?.whatToBring, fallbackTour?.whatToBring || []),
    difficulty_details: parseDifficultyDetails(
      spreadsheetTour?.difficulty_details,
      fallbackTour?.difficulty_details || {
        level: '',
        fitness: '',
        terrain: '',
        elevation: '',
      }
    ),
  };

  // Calculate pricing based on selected group size
  const pricingInfo = formData.groupSize ? calculateTotalCost(tour.price, formData.groupSize) : null;

  return (
    <div style={{ paddingTop: '80px' }}>
      {/* Hero Section */}
      <section 
        className="hero" 
        style={{ 
          height: '70vh',
          backgroundImage: `linear-gradient(135deg, rgba(15, 23, 42, 0.58), rgba(15, 23, 42, 0.25)), url(${tour.image})`
        }}
      >
        <div className="hero-content">
          <Link to="/tours" className="btn btn-secondary" style={{ marginBottom: '2rem' }}>
            <ArrowLeft size={20} />
            Back to Picnics
          </Link>
          <h1 className="fade-in">{tour.name}</h1>
          <p className="fade-in" style={{ marginBottom: '3rem' }}>{tour.description}</p>
          <div 
            className="hero-stats fade-in" 
            style={{ 
              position: 'relative',
              bottom: 'auto',
              left: 'auto',
              transform: 'none',
              display: 'flex',
              gap: '2rem',
              justifyContent: 'center',
              flexWrap: 'wrap',
              background: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(10px)',
              padding: '1.5rem 2rem',
              borderRadius: '15px',
              border: '1px solid rgba(255, 255, 255, 0.2)'
            }}
          >
            <div className="stat" style={{ textAlign: 'center' }}>
              <Clock size={20} style={{ marginBottom: '0.5rem' }} />
              <span className="stat-label" style={{ display: 'block', fontSize: '1rem' }}>{tour.duration}</span>
            </div>
            <div className="stat" style={{ textAlign: 'center' }}>
              <Users size={20} style={{ marginBottom: '0.5rem' }} />
              <span className="stat-label" style={{ display: 'block', fontSize: '1rem' }}>
                Max {tour.maxPeople || 4} people
              </span>
            </div>
            <div className="stat" style={{ textAlign: 'center' }}>
              <MapPin size={20} style={{ marginBottom: '0.5rem' }} />
              <span className="stat-label" style={{ display: 'block', fontSize: '1rem' }}>{tour.location}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Tour Overview */}
      <section className="section">
        <div className="container">
          <div className="contact-content">
            {/* Left Column - Tour Details */}
            <div className="slide-in-left">
              <div className="tour-overview">
                <h2>Daily Itinerary</h2>
                <div className="info-card">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    {tour.itinerary.map((item, i) => (
                      <div key={i} className="tour-itinerary-item">
                        <div style={{ 
                          minWidth: '80px', 
                          fontWeight: '600', 
                          color: 'var(--primary-color)' 
                        }}>
                          {item.time}
                        </div>
                        <div>
                          <h4>{item.activity}</h4>
                          <p style={{ margin: 0, color: 'var(--gray)' }}>{item.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Booking Form */}
            <div className="slide-in-right">
              <div className="info-card tour-price-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span className="price" style={{ fontSize: '2rem' }}>{tour.price}</span>
                    {tour.originalPrice && (
                      <span className="original-price" style={{ textDecoration: 'line-through', marginLeft: '0.5rem' }}>
                        {tour.originalPrice}
                      </span>
                    )}
                    <div className="price-label">per person</div>
                    <div style={{ 
                      fontSize: '0.9rem', 
                      color: 'var(--primary-color)', 
                      fontWeight: '600',
                      marginTop: '0.5rem'
                    }}>
                      Bring more friends, save more — up to 15% off when 4 ride together!
                    </div>
                  </div>
                  <div className="tour-badge tour-price-badge">
                    {tour.difficulty}
                  </div>
                </div>
              </div>

              {/* Highlighted Booking Form */}
              <div 
                className="info-card" 
                id="booking-form"
                style={{
                  background: 'linear-gradient(135deg, rgba(68, 217, 68, 0.05), rgba(122, 239, 119, 0.03))',
                  border: '3px solid var(--primary-color)',
                  boxShadow: '0 15px 40px rgba(68, 217, 68, 0.15)',
                  position: 'relative'
                }}
              >
                {/* Highlight Badge */}
                <div style={{
                  position: 'absolute',
                  top: '-15px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  background: 'var(--primary-color)',
                  color: 'white',
                  padding: '0.5rem 1.5rem',
                  borderRadius: '20px',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  boxShadow: '0 4px 15px rgba(68, 217, 68, 0.3)'
                }}>
                  🎯 Book Your Adventure
                </div>

                <h3 style={{ marginTop: '1rem', textAlign: 'center', color: 'var(--primary-color)' }}>
                  Reserve Your {tour.name} Picnic
                </h3>
                <p style={{ marginBottom: '1.5rem', color: 'var(--gray)', textAlign: 'center' }}>
                  Fill out the form below and we'll get back to you with a customized tour proposal.
                </p>
                
                {/* Success/Error Messages */}
                {submitStatus === 'success' && (
                  <div style={{ 
                    background: 'var(--success)', 
                    color: 'white', 
                    padding: '1rem', 
                    borderRadius: '8px', 
                    marginBottom: '1rem' 
                  }}>
                    ✅ Thank you! Your booking inquiry has been submitted successfully. We'll get back to you within 24 hours.
                  </div>
                )}
                
                {submitStatus === 'error' && (
                  <div style={{ 
                    background: 'var(--error)', 
                    color: 'white', 
                    padding: '1rem', 
                    borderRadius: '8px', 
                    marginBottom: '1rem' 
                  }}>
                    ❌ There was an error submitting your inquiry. Please try again or contact us directly.
                  </div>
                )}
                
                <form onSubmit={handleSubmit} className="contact-form">
                  <div className="form-row">
                    <div className="form-group">
                      <label>Full Name <span style={{color: 'black'}}>*</span></label>
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                        placeholder="Your full name"
                        disabled={isSubmitting}
                        style={{borderColor: errors.name ? 'red' : ''}}
                      />
                      {errors.name && <span style={{color: 'red', fontSize: '0.8rem'}}>{errors.name}</span>}
                    </div>
                    <div className="form-group">
                      <label>Email Address <span style={{color: 'black'}}>*</span></label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        placeholder="your.email@example.com"
                        disabled={isSubmitting}
                        style={{borderColor: errors.email ? 'red' : ''}}
                      />
                      {errors.email && <span style={{color: 'red', fontSize: '0.8rem'}}>{errors.email}</span>}
                    </div>
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label>Country <span style={{color: 'black'}}>*</span></label>
                      <div className="country-autocomplete">
                        <input
                          type="text"
                          name="country"
                          value={countryQuery}
                          onChange={(event) => {
                            const value = event.target.value;
                            setCountryQuery(value);
                            setCountryPhoneCode('');
                            setFormData((prev) => ({ ...prev, country: '' }));
                            setActiveCountryIndex(0);
                            setShowCountrySuggestions(true);
                            setErrors((prev) => ({
                              ...prev,
                              country: value.trim() ? '' : 'This field is required'
                            }));
                          }}
                          onFocus={() => setShowCountrySuggestions(true)}
                          onBlur={() => window.setTimeout(() => setShowCountrySuggestions(false), 150)}
                          onKeyDown={(event) => {
                            if (event.key === 'ArrowDown') {
                              event.preventDefault();
                              if (filteredCountries.length === 0) return;
                              setActiveCountryIndex((index) =>
                                Math.min(index + 1, filteredCountries.length - 1)
                              );
                            } else if (event.key === 'ArrowUp') {
                              event.preventDefault();
                              if (filteredCountries.length === 0) return;
                              setActiveCountryIndex((index) => Math.max(index - 1, 0));
                            } else if (event.key === 'Enter' && showCountrySuggestions && filteredCountries[activeCountryIndex]) {
                              event.preventDefault();
                              selectCountry(filteredCountries[activeCountryIndex]);
                            } else if (event.key === 'Escape') {
                              setShowCountrySuggestions(false);
                            }
                          }}
                          placeholder="Start typing your country"
                          disabled={isSubmitting}
                          autoComplete="country-name"
                          role="combobox"
                          aria-expanded={showCountrySuggestions}
                          aria-controls="country-suggestions"
                          aria-autocomplete="list"
                          style={{borderColor: errors.country ? 'red' : ''}}
                        />
                        {showCountrySuggestions && countryQuery.trim() && filteredCountries.length > 0 && (
                          <ul id="country-suggestions" className="country-suggestions" role="listbox">
                            {filteredCountries.map((country, index) => (
                              <li
                                key={country.code}
                                role="option"
                                aria-selected={index === activeCountryIndex}
                                className={index === activeCountryIndex ? 'active' : ''}
                                onMouseDown={(event) => event.preventDefault()}
                                onClick={() => selectCountry(country)}
                              >
                                {country.name} <span>{country.phone}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                      {errors.country && <span style={{color: 'red', fontSize: '0.8rem'}}>{errors.country}</span>}
                    </div>
                    <div className="form-group">
                      <label>WhatsApp Number <span style={{color: 'black'}}>*</span></label>
                      <div className="phone-input-group">
                        <span className="phone-country-code">
                          {countryPhoneCode || 'Code'}
                        </span>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleInputChange}
                          placeholder="77 123 4567"
                          inputMode="tel"
                          maxLength={20}
                          disabled={isSubmitting || !countryPhoneCode}
                          style={{borderColor: errors.phone ? 'red' : ''}}
                        />
                      </div>
                      {errors.phone && <span style={{color: 'red', fontSize: '0.8rem'}}>{errors.phone}</span>}
                    </div>
                  </div>
                  
                  <div className="form-row">
                    <div className="form-group">
                      <label>Group Size <span style={{color: 'black'}}>*</span></label>
                      <select
                        name="groupSize"
                        value={formData.groupSize}
                        onChange={handleInputChange}
                        disabled={isSubmitting}
                        style={{borderColor: errors.groupSize ? 'red' : ''}}
                      >
                        <option value="">Select group size</option>
                        <option value="1">1 person</option>
                        <option value="2">2 people (5% discount)</option>
                        <option value="3">3 people (10% discount)</option>
                        <option value="4">4 people (15% discount)</option>
                      </select>
                      {errors.groupSize && <span style={{color: 'red', fontSize: '0.8rem'}}>{errors.groupSize}</span>}
                    </div>
                    <div className="form-group">
                      <label>Preferred Date <span style={{color: 'black'}}>*</span></label>
                      <input
                        type="date"
                        name="preferredDate"
                        value={formData.preferredDate}
                        onChange={handleInputChange}
                        min={new Date().toISOString().split('T')[0]}
                        disabled={isSubmitting}
                        style={{borderColor: errors.preferredDate ? 'red' : ''}}
                      />
                      {errors.preferredDate && <span style={{color: 'red', fontSize: '0.8rem'}}>{errors.preferredDate}</span>}
                    </div>
                  </div>
                  
                  {/* Display total cost if group size is selected */}
                  {pricingInfo && (
                    <div style={{ 
                      background: 'var(--light-color)', 
                      padding: '1rem', 
                      borderRadius: '10px', 
                      marginBottom: '1rem',
                      border: '2px solid var(--primary-color)'
                    }}>
                      <h4 style={{ marginBottom: '0.5rem', color: 'var(--primary-color)' }}>
                        Group Pricing ({formData.groupSize} {formData.groupSize === '1' ? 'person' : 'people'})
                      </h4>
                      {pricingInfo.discount > 0 && (
                        <>
                          <p style={{ margin: '0.25rem 0', textDecoration: 'line-through', color: 'var(--gray)' }}>
                            Original Total: ${pricingInfo.originalTotal}
                          </p>
                          <p style={{ margin: '0.25rem 0', color: 'var(--primary-color)', fontWeight: '600' }}>
                            {pricingInfo.discount}% Group Discount Applied!
                          </p>
                          <p style={{ margin: '0.25rem 0' }}>
                            Discounted Price: ${pricingInfo.pricePerPerson.toFixed(0)} per person
                          </p>
                        </>
                      )}
                      <p style={{ margin: '0.25rem 0', fontSize: '1.2rem', fontWeight: '700', color: 'var(--primary-color)' }}>
                        Total Cost: ${pricingInfo.discountedTotal.toFixed(0)}
                      </p>
                    </div>
                  )}
                  
                  <div className="form-group">
                    <label>Message</label>
                    <textarea
                      name="message"
                      value={formData.message}
                      onChange={handleInputChange}
                      rows={4}
                      placeholder="Tell us about your interests, fitness level, any special requirements, or questions you have..."
                      disabled={isSubmitting}
                    ></textarea>
                  </div>
                  
                  <button 
                    type="submit" 
                    className="btn btn-primary btn-large" 
                    style={{ 
                      width: '100%', 
                      marginBottom: '1rem',
                      background: 'linear-gradient(135deg, var(--primary-color), var(--primary-light))',
                      boxShadow: '0 8px 25px rgba(68, 217, 68, 0.4)',
                      fontSize: '1.1rem',
                      fontWeight: '700'
                    }}
                    disabled={isSubmitting}
                  >
                    <Send size={20} />
                    {isSubmitting ? 'Sending Your Request...' : 'Send Booking Inquiry'}
                  </button>
                  
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <a href="tel:+94771234567" className="btn btn-secondary" style={{ flex: 1 }}>
                      <Phone size={16} />
                      Call
                    </a>
                    <a href="mailto:info@peakpedals.lk" className="btn btn-secondary" style={{ flex: 1 }}>
                      <Mail size={16} />
                      Email
                    </a>
                  </div>
                </form>
              </div>

              <div className="info-card">
                <h3>Difficulty Level</h3>
                <p><strong>Fitness:</strong> {tour.difficulty_details.fitness}</p>
                <p><strong>Terrain:</strong> {tour.difficulty_details.terrain}</p>
                <p><strong>Elevation:</strong> {tour.difficulty_details.elevation}</p>
              </div>

              <div className="info-card">
                <h3>Highlights</h3>
                <div className="tour-highlights">
                  {tour.highlights.map((highlight, i) => (
                    <span key={i} className="highlight-tag">
                      {highlight}
                    </span>
                  ))}
                </div>
              </div>

              <div className="info-card">
                <h3>What's Included</h3>
                <ul>
                  {tour.includes.map((item, i) => (
                    <li key={i}>
                      <Check size={16} style={{ color: 'var(--primary-color)', marginRight: '0.5rem' }} />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="info-card">
                <h3>What to Bring</h3>
                <ul>
                  {tour.whatToBring.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      {tour.gallery && tour.gallery.length > 0 && (
        <section className="section features">
          <div className="container">
            <div className="section-title">
              <h2 className="fade-in">Tour Gallery</h2>
            </div>
            
            <div className="gallery-grid">
              {tour.gallery.map((image, index) => (
                <div key={index} className="gallery-item fade-in">
                  <img src={image} alt={`${tour.name} ${index + 1}`} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="section cta-section">
        <div className="container">
          <div className="cta-content fade-in">
            <h2>Ready to Book Your {tour.name} Picnic?</h2>
            <p>
              Join us for this unforgettable e-bike experience. Contact us today 
              to secure your spot and create memories that will last a lifetime.
            </p>
            <div className="cta-buttons">
              <button 
                onClick={scrollToBookingForm}
                className="btn btn-primary btn-large"
              >
                Book Now - {tour.price}
              </button>
              <Link to="/tours" className="btn btn-secondary btn-large">
                View Other Picnics
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default TourDetails;