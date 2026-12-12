import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp, HelpCircle, Clock, Users, MapPin, Shield, Leaf, Camera, AlertTriangle } from 'lucide-react';

const FAQ: React.FC = () => {
  const [openFAQ, setOpenFAQ] = useState<number | null>(null);

  useEffect(() => {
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

    const animatedElements = document.querySelectorAll('.fade-in');
    animatedElements.forEach(el => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  const toggleFAQ = (index: number) => {
    setOpenFAQ(openFAQ === index ? null : index);
  };

  const faqCategories = [
    {
      title: "Booking & Reservations",
      icon: <Clock className="category-icon" />,
      faqs: [
        {
          question: "How far in advance should I book my picnic?",
          answer: "We recommend booking at least 24-48 hours in advance, especially during peak season (December to March). However, we can sometimes accommodate same-day bookings if bikes are available."
        },
        {
          question: "What is your cancellation policy?",
          answer: "Free cancellation up to 24 hours before your picnic. Cancellations within 24 hours are subject to a 50% charge. No-shows will be charged the full amount. Weather-related cancellations are fully refundable."
        },
        {
          question: "Can I modify my booking after confirmation?",
          answer: "Yes, you can modify your booking up to 12 hours before the Picnic start time, subject to availability. Changes to group size or Picnic type may affect pricing."
        },
        {
          question: "Do you offer group discounts?",
          answer: "Yes! Groups of 2 or more receive from 5% to 15% discount. Corporate and educational groups may qualify for additional discounts."
        }
      ]
    },
    {
      title: "Picnic Details",
      icon: <MapPin className="category-icon" />,
      faqs: [
        {
          question: "What is included in the Picnic price?",
          answer: "All Picnics include premium e-bike rental, safety helmet, professional guide, refreshments/meals as specified, photography assistance, and emergency support. Specific inclusions vary by Picnic - check individual Picnic descriptions."
        },
        {
          question: "How difficult are the Picnics?",
          answer: "We offer Picnics for all fitness levels. Easy Picnics are suitable for beginners and families. Moderate Picnics require basic fitness. Difficult Picnics are for experienced riders. Our e-bikes make hills much easier!"
        },
        {
          question: "What happens if it rains?",
          answer: "Picnics may be postponed or cancelled for safety during heavy rain. Light rain doesn't usually stop us - we provide rain gear! We'll contact you if weather conditions are unsuitable and offer rescheduling or full refund."
        },
        {
          question: "Can children participate in the Picnics?",
          answer: "Children 12+ can participate with adult supervision. Children under 16 must be accompanied by a parent/guardian. Some challenging Picnics have age restrictions for safety."
        }
      ]
    },
    {
      title: "Equipment & Safety",
      icon: <Shield className="category-icon" />,
      faqs: [
        {
          question: "Are the e-bikes safe and well-maintained?",
          answer: "Absolutely! Our premium e-bikes are serviced daily and undergo comprehensive maintenance weekly. All bikes are equipped with quality brakes, lights, and safety features. We provide full safety briefings before each Picnic."
        },
        {
          question: "What safety equipment is provided?",
          answer: "We provide certified helmets, reflective vests, and first aid kits. Our guides are trained in first aid and emergency procedures."
        },
        {
          question: "Do I need cycling experience?",
          answer: "Basic cycling ability is required, but e-bikes are very user-friendly. We provide a practice session before starting. Our guides adjust the pace to match the group's comfort level."
        },
        {
          question: "What are the weight and age limits?",
          answer: "Maximum weight limit is 90kg. For difficult routes it's 80KG. Minimum age is 12 years. Riders must be able to safely operate a bicycle and follow safety instructions."
        }
      ]
    },
        {
      title: "Restrictions & Things to Avoid",
      icon: <AlertTriangle className="category-icon" />,
      faqs: [
        {
          question: "Who should avoid joining an e-bike tour?",
          answer: "For safety reasons, guests who are pregnant, under the influence of alcohol or medication that impairs balance, or have severe heart, back, or joint conditions should avoid riding. Guests must also be able to ride a standard bicycle confidently."
        },
        {
          question: "Are there any age, height, or weight restrictions?",
          answer: "Riders must be at least 14 years old (with adult supervision for minors) and tall enough to comfortably stand over the bike frame and reach the brakes. For safety and battery performance, our e-bikes have a maximum rider weight limit of 90 kg ."
        },
        {
          question: "What items are restricted during the tour and picnic?",
          answer: "Alcohol, illegal substances, and smoking or vaping near dry grasslands and forest reserves are strictly prohibited. We also ask guests to avoid bringing single-use plastics so we can keep Sri Lanka's hill country clean."
        },
     
        {
          question: "Are there any rules regarding wildlife and local communities?",
          answer: "Please avoid feeding wild animals, plucking tea leaves or protected mountain flora, and entering private estate worker homes without permission. Always follow your guide's instructions when passing through villages and tea plantations."
        }
      ]
    },

    {
      title: "What to Bring",
      icon: <Camera className="category-icon" />,
      faqs: [
        {
          question: "What should I wear for the Picnic?",
          answer: "Comfortable, weather-appropriate clothing and closed-toe shoes (sneakers or hiking shoes). Avoid loose clothing that might catch in bike parts. We recommend layers for changing mountain weather."
        },
        {
          question: "What should I bring?",
          answer: "Bring sunscreen, sunglasses, camera/phone, water bottle (we provide refills), and any personal medications. Light jacket for early morning Picnics. We provide waterproof bags for your belongings."
        },
        {
          question: "Can I bring my own camera equipment?",
          answer: "Yes! We encourage photography and provide secure storage. Our guides are happy to help with photos and know the best spots. Professional photographers can bring equipment - we have special secure carriers."
        },
        {
          question: "Is food provided on Picnics?",
          answer: "Depends on the Picnic. Breakfast Picnics include traditional Sri Lankan breakfast. Full-day Picnics include lunch. Picnics feature gourmet outdoor dining. Snacks and refreshments are provided on all Picnics."
        }
      ]
    },
    {
      title: "Location & Transportation",
      icon: <Users className="category-icon" />,
      faqs: [
        {
          question: "Where do Picnics start and end?",
          answer: "Depends on the route. Normally we provide hotel pickup and dropoff for all inclusive full day picnics. We're easily accessible from major hotels and guesthouses. Exact meeting point details are provided in specific picnic descriptions."
        },
        {
          question: "Do you provide transportation to the starting point?",
          answer: "For mini picnics, We can arrange pickup from accommodations in Ella or Haputale town for a small fee. For full-day picnics, we provide complimentary pickup and dropoff from most hotels in the area. Please confirm when booking."
        },
        {
          question: "How do I get to Haputale?",
          answer: "Haputale is accessible by train (scenic hill country railway), bus, or car. The nearest airport is Colombo (4.5 hours drive). We can provide detailed directions and transport recommendations."
        },
        {
          question: "Is parking available?",
          answer: "Yes, free secure parking is available at our base for guests arriving by car or motorbike."
        }
      ]
    },
    {
      title: "Special Requirements",
      icon: <Leaf className="category-icon" />,
      faqs: [
        {
          question: "Can you accommodate dietary restrictions?",
          answer: "Yes! We can accommodate vegetarian, vegan, gluten-free, and other dietary requirements. Please inform us when booking so we can prepare appropriate meals and snacks."
        },
        {
          question: "Do you offer private Picnics?",
          answer: "Yes! Private Picnics are available for couples, families, or groups who prefer a personalized experience. Private Picnics can be customized to your interests and fitness level."
        },
        {
          question: "Can Picnics be customized?",
          answer: "Absolutely! We love creating unique experiences. Tell us your interests - photography, culture, nature, adventure - and we'll design a Picnic just for you. Custom Picnics require advance notice."
        },
        {
          question: "Are Picnics suitable for people with disabilities?",
          answer: "We strive to be inclusive. Some of our easier routes may be suitable depending on the specific disability. Please contact us to discuss your needs and we'll work together to find the best options."
        }
      ]
    }
  ];

  return (
    <div>
      {/* Hero Section with Cover Image */}
      <section className="hero" style={{
        height: '100vh',
        backgroundImage: `url('/assets/images/cover_images/faq.jpg')`,
        backgroundPosition: 'center',
        backgroundSize: 'cover',
        backgroundRepeat: 'no-repeat',
        position: 'relative',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        paddingBottom: '200px'
      }}>
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(0, 0, 0, 0.15)'
        }}></div>
        <div className="hero-content" style={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
          <h1 className="carousel-main-heading fade-in">FREQUENTLY ASKED QUESTIONS</h1>
          <h2 className="carousel-sub-heading fade-in">Everything You Need to Know About Our E-Bike picnics?</h2>
        </div>
      </section>

      {/* FAQ Categories */}
      <section className="section">
        <div className="container">
          <div className="section-title">
            <h2 className="fade-in">Find Your Answers</h2>
            <p className="fade-in">
              Browse through our comprehensive FAQ sections or contact us directly for personalized assistance
            </p>
          </div>

          <div className="faq-categories">
            {faqCategories.map((category, categoryIndex) => (
              <div key={categoryIndex} className="faq-category fade-in">
                <div className="category-header">
                  {category.icon}
                  <h3>{category.title}</h3>
                </div>
                
                <div className="faq-list">
                  {category.faqs.map((faq, faqIndex) => {
                    const globalIndex = categoryIndex * 10 + faqIndex;
                    return (
                      <div key={faqIndex} className="faq-item">
                        <button
                          className="faq-question"
                          onClick={() => toggleFAQ(globalIndex)}
                        >
                          <span>{faq.question}</span>
                          {openFAQ === globalIndex ? (
                            <ChevronUp size={20} />
                          ) : (
                            <ChevronDown size={20} />
                          )}
                        </button>
                        
                        <div className={`faq-answer ${openFAQ === globalIndex ? 'open' : ''}`}>
                          <p>{faq.answer}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="section cta-section">
        <div className="container">
          <div className="cta-content fade-in">
            <HelpCircle size={48} style={{ marginBottom: '1rem', opacity: 0.8 }} />
            <h2>Still Have Questions?</h2>
            <p>
              Can't find what you're looking for? Our friendly team is here to help! 
              Contact us directly and we'll get back to you within a few hours.
            </p>
            <div className="cta-buttons">
              <a href="/contact" className="btn btn-primary btn-large">
                Contact Us
              </a>
              <a href="https://wa.me/94717401012" className="btn btn-secondary btn-large">
                WhatsApp Us
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default FAQ;