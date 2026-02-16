import { useState, useEffect, useRef } from 'react';
import { motion, useScroll, useSpring, AnimatePresence, type Variants } from 'framer-motion';
import { Link } from 'react-router-dom';

import {
  Scale, Clock, CheckCircle, XCircle, ArrowRight, Calculator, ShieldCheck, Users,
  ChevronDown, Play, Building2, FolderOpen, Search, FileText, BarChart3, Globe,
  Mail, Phone, Star, Quote, Sparkles, Briefcase, Bell, Menu, X, ArrowUp,
  CreditCard, Zap, Heart, Calendar, Target, Award,
  Gavel, Landmark, MessageCircle, TrendingUp, ScrollText,
  Github, Twitter, Linkedin, FileCheck, Server, Smartphone,
  Download, BookOpen, Video, Mic, Fingerprint, Cpu,
  Database, Workflow, UploadCloud, Settings, WifiOff,
  Activity, Gauge, ChevronRight,
  FileSignature, KeyRound, EyeOff, ShieldPlus,
} from 'lucide-react';

// ============================================
// ANIMATION VARIANTS
// ============================================
const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" } }
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 }
  }
};

// ============================================
// PARTICLES BACKGROUND
// ============================================
function ParticlesBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let particles: Array<{
      x: number;
      y: number;
      vx: number;
      vy: number;
      size: number;
      opacity: number;
    }> = [];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    const createParticles = () => {
      particles = [];
      const count = Math.min(60, Math.floor(window.innerWidth / 25));
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4,
          size: Math.random() * 2.5 + 0.5,
          opacity: Math.random() * 0.6 + 0.2
        });
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;
        
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;
        
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(245, 158, 11, ${p.opacity})`;
        ctx.fill();
        
        particles.slice(i + 1).forEach(p2 => {
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          
          if (dist < 180) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(245, 158, 11, ${0.15 * (1 - dist / 180)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        });
      });
      
      animationId = requestAnimationFrame(animate);
    };

    resize();
    createParticles();
    animate();

    window.addEventListener('resize', () => {
      resize();
      createParticles();
    });

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ opacity: 0.7 }}
    />
  );
}

// ============================================
// FAQ ITEM COMPONENT
// ============================================
function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <motion.div
      initial={false}
      className="border border-slate-800 rounded-2xl bg-slate-900/40 backdrop-blur-sm overflow-hidden hover:border-amber-500/20 transition-colors"
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-6 py-5 flex items-center justify-between text-left hover:bg-slate-800/30 transition-colors"
      >
        <span className="font-medium text-slate-100 pr-4">{question}</span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.3 }}
          className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center"
        >
          <ChevronDown className={`w-5 h-5 ${isOpen ? 'text-amber-500' : 'text-slate-400'}`} />
        </motion.div>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="px-6 pb-5 text-slate-400 leading-relaxed">
              {answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ============================================
// PAIN CARD COMPONENT
// ============================================
function PainCard({ icon: Icon, title, description, cost }: { 
  icon: React.ElementType; 
  title: string; 
  description: string; 
  cost: string;
}) {
  return (
    <motion.div
      variants={fadeInUp}
      whileHover={{ y: -10, transition: { duration: 0.2 } }}
      className="p-6 bg-gradient-to-br from-slate-900/90 to-slate-900/50 border border-slate-800 rounded-2xl hover:border-red-500/30 transition-all duration-300 group backdrop-blur-sm"
    >
      <div className="flex items-start gap-4">
        <motion.div
          whileHover={{ rotate: [0, -10, 10, 0] }}
          transition={{ duration: 0.5 }}
          className="p-3 bg-red-500/10 rounded-xl group-hover:bg-red-500/20 transition-colors"
        >
          <Icon className="w-6 h-6 text-red-400" />
        </motion.div>
        <div className="flex-1">
          <h3 className="font-semibold text-slate-100 mb-2">{title}</h3>
          <p className="text-slate-400 text-sm mb-4 leading-relaxed">{description}</p>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-red-500/10 rounded-full">
            <span className="text-red-400 text-sm font-medium">{cost}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ============================================
// FEATURE CARD COMPONENT
// ============================================
function FeatureCard({ icon: Icon, title, description, color = 'amber' }: { 
  icon: React.ElementType; 
  title: string; 
  description: string;
  color?: 'amber' | 'emerald' | 'blue' | 'purple' | 'rose';
}) {
  const colorClasses = {
    amber: 'from-amber-500/20 to-amber-600/10 text-amber-500',
    emerald: 'from-emerald-500/20 to-emerald-600/10 text-emerald-500',
    blue: 'from-blue-500/20 to-blue-600/10 text-blue-500',
    purple: 'from-purple-500/20 to-purple-600/10 text-purple-500',
    rose: 'from-rose-500/20 to-rose-600/10 text-rose-500',
  };

  return (
    <motion.div
      variants={fadeInUp}
      whileHover={{ y: -10, scale: 1.02, transition: { duration: 0.2 } }}
      className="p-6 bg-gradient-to-br from-slate-900/90 to-slate-900/50 border border-slate-800 rounded-2xl hover:border-amber-500/30 transition-all duration-300 group backdrop-blur-sm"
    >
      <motion.div
        whileHover={{ rotate: 360 }}
        transition={{ duration: 0.6 }}
        className={`w-14 h-14 bg-gradient-to-br ${colorClasses[color]} rounded-xl flex items-center justify-center mb-4 group-hover:shadow-lg transition-shadow`}
      >
        <Icon className="w-7 h-7 text-white" />
      </motion.div>
      <h3 className="font-semibold text-slate-100 mb-3 text-lg">{title}</h3>
      <p className="text-slate-400 text-sm leading-relaxed">{description}</p>
    </motion.div>
  );
}

// ============================================
// TESTIMONIAL CARD COMPONENT
// ============================================
function TestimonialCard({ name, role, firm, content, rating, image, featured = false }: { 
  name: string; 
  role: string; 
  firm: string; 
  content: string; 
  rating: number;
  image: string;
  featured?: boolean;
}) {
  return (
    <motion.div
      variants={fadeInUp}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      className={`p-6 bg-gradient-to-br from-slate-900/90 to-slate-900/50 border ${featured ? 'border-amber-500/50' : 'border-slate-800'} rounded-2xl hover:border-amber-500/30 transition-all duration-300 backdrop-blur-sm relative`}
    >
      {featured && (
        <div className="absolute -top-3 left-6 px-3 py-1 bg-amber-500 text-slate-950 text-xs font-bold rounded-full">
          DESTACADO
        </div>
      )}
      <div className="flex items-center gap-1 mb-4">
        {[...Array(5)].map((_, i) => (
          <Star key={i} className={`w-4 h-4 ${i < rating ? 'text-amber-400 fill-amber-400' : 'text-slate-600'}`} />
        ))}
      </div>
      <Quote className="w-8 h-8 text-amber-500/20 mb-4" />
      <p className="text-slate-300 mb-6 leading-relaxed italic">&ldquo;{content}&rdquo;</p>
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center text-slate-950 font-bold text-lg">
          {image}
        </div>
        <div>
          <div className="font-semibold text-slate-100">{name}</div>
          <div className="text-sm text-slate-400">{role}</div>
          <div className="text-xs text-amber-500">{firm}</div>
        </div>
      </div>
    </motion.div>
  );
}

// ============================================
// PRICING CARD COMPONENT
// ============================================
function PricingCard({ name, price, period, description, features, highlighted, cta, delay }: { 
  name: string; 
  price: string; 
  period: string;
  description: string;
  features: string[]; 
  highlighted?: boolean;
  cta: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.5 }}
      whileHover={{ y: -10, transition: { duration: 0.2 } }}
      className={`relative p-8 rounded-3xl transition-all duration-300 ${highlighted 
        ? 'bg-gradient-to-br from-amber-500 to-amber-600 text-slate-950 scale-105 shadow-2xl shadow-amber-500/30 z-10' 
        : 'bg-slate-900/80 border border-slate-800 hover:border-slate-700 backdrop-blur-sm'
      }`}
    >
      {highlighted && (
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1.5 bg-slate-950 text-amber-500 text-xs font-bold rounded-full border border-amber-500/30"
        >
          MÁS POPULAR
        </motion.div>
      )}
      <div className="mb-6">
        <h3 className={`text-xl font-bold mb-2 ${highlighted ? 'text-slate-950' : 'text-slate-100'}`}>{name}</h3>
        <p className={`text-sm ${highlighted ? 'text-slate-800/80' : 'text-slate-400'}`}>{description}</p>
      </div>
      <div className="mb-6">
        <span className={`text-5xl font-bold ${highlighted ? 'text-slate-950' : 'text-slate-100'}`}>{price}</span>
        <span className={`text-sm ${highlighted ? 'text-slate-800/80' : 'text-slate-400'}`}>{period}</span>
      </div>
      <ul className="space-y-4 mb-8">
        {features.map((feature, i) => (
          <li key={i} className="flex items-center gap-3">
            <div className={`w-5 h-5 rounded-full flex items-center justify-center ${highlighted ? 'bg-slate-950/20' : 'bg-amber-500/20'}`}>
              <CheckCircle className={`w-3.5 h-3.5 ${highlighted ? 'text-slate-950' : 'text-amber-500'}`} />
            </div>
            <span className={`text-sm ${highlighted ? 'text-slate-800' : 'text-slate-300'}`}>{feature}</span>
          </li>
        ))}
      </ul>
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={`w-full py-4 rounded-xl font-bold transition-all ${highlighted 
          ? 'bg-slate-950 text-amber-500 hover:bg-slate-900 shadow-lg' 
          : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
        }`}
      >
        {cta}
      </motion.button>
    </motion.div>
  );
}

// ============================================
// BLOG CARD COMPONENT
// ============================================
function BlogCard({ title, excerpt, category, date, readTime, image, delay, author }: {
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readTime: string;
  image: string;
  delay: number;
  author: { name: string; avatar: string };
}) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.5 }}
      whileHover={{ y: -8, transition: { duration: 0.2 } }}
      className="group bg-slate-900/60 border border-slate-800 rounded-2xl overflow-hidden hover:border-amber-500/30 transition-all duration-300 backdrop-blur-sm"
    >
      <div className="h-48 bg-gradient-to-br from-slate-800 to-slate-900 relative overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center text-6xl">
          {image}
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent" />
        <div className="absolute top-4 left-4">
          <span className="px-3 py-1 bg-amber-500/20 text-amber-500 text-xs font-medium rounded-full backdrop-blur-sm">
            {category}
          </span>
        </div>
      </div>
      <div className="p-6">
        <div className="flex items-center gap-4 text-xs text-slate-500 mb-3">
          <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {date}</span>
          <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {readTime}</span>
        </div>
        <h3 className="font-semibold text-slate-100 mb-2 group-hover:text-amber-500 transition-colors line-clamp-2">
          {title}
        </h3>
        <p className="text-slate-400 text-sm mb-4 line-clamp-2">{excerpt}</p>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center text-xs font-bold text-slate-950">
              {author.avatar}
            </div>
            <span className="text-xs text-slate-400">{author.name}</span>
          </div>
          <a href="#" className="inline-flex items-center gap-1 text-amber-500 text-sm font-medium hover:gap-2 transition-all">
            Leer más <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </motion.article>
  );
}

// ============================================
// TEAM MEMBER CARD
// ============================================
function TeamMember({ name, role, bio, image, delay, socials }: {
  name: string;
  role: string;
  bio: string;
  image: string;
  delay: number;
  socials: { twitter?: string; linkedin?: string; email?: string };
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.5 }}
      whileHover={{ y: -8 }}
      className="group text-center"
    >
      <div className="relative w-32 h-32 mx-auto mb-4">
        <motion.div 
          className="absolute inset-0 bg-gradient-to-br from-amber-500 to-amber-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity blur-xl"
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <div className="relative w-full h-full bg-gradient-to-br from-slate-800 to-slate-900 rounded-full flex items-center justify-center text-4xl border-2 border-slate-700 group-hover:border-amber-500 transition-colors overflow-hidden">
          {image}
        </div>
      </div>
      <h3 className="font-bold text-slate-100 text-lg">{name}</h3>
      <p className="text-amber-500 text-sm mb-2">{role}</p>
      <p className="text-slate-400 text-sm max-w-xs mx-auto mb-4">{bio}</p>
      <div className="flex justify-center gap-3">
        {socials.twitter && (
          <a href={socials.twitter} className="w-8 h-8 bg-slate-800 rounded-full flex items-center justify-center text-slate-400 hover:bg-amber-500 hover:text-slate-950 transition-colors">
            <Twitter className="w-4 h-4" />
          </a>
        )}
        {socials.linkedin && (
          <a href={socials.linkedin} className="w-8 h-8 bg-slate-800 rounded-full flex items-center justify-center text-slate-400 hover:bg-amber-500 hover:text-slate-950 transition-colors">
            <Linkedin className="w-4 h-4" />
          </a>
        )}
        {socials.email && (
          <a href={socials.email} className="w-8 h-8 bg-slate-800 rounded-full flex items-center justify-center text-slate-400 hover:bg-amber-500 hover:text-slate-950 transition-colors">
            <Mail className="w-4 h-4" />
          </a>
        )}
      </div>
    </motion.div>
  );
}

// ============================================
// ROADMAP ITEM
// ============================================
function RoadmapItem({ quarter, title, items, completed, delay, isLast }: {
  quarter: string;
  title: string;
  items: string[];
  completed: boolean;
  delay: number;
  isLast: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.5 }}
      className={`relative pl-8 ${isLast ? '' : 'pb-8'} border-l-2 ${completed ? 'border-amber-500' : 'border-slate-800'}`}
    >
      <motion.div 
        className={`absolute left-0 top-0 w-4 h-4 -translate-x-[9px] rounded-full border-2 ${completed ? 'bg-amber-500 border-amber-500' : 'bg-slate-950 border-slate-600'}`}
        whileHover={{ scale: 1.3 }}
        transition={{ duration: 0.2 }}
      />
      <div className="flex items-center gap-3 mb-2">
        <span className={`px-3 py-1 text-xs font-medium rounded-full ${completed ? 'bg-amber-500/20 text-amber-500' : 'bg-slate-800 text-slate-400'}`}>{quarter}</span>
        {completed && <CheckCircle className="w-4 h-4 text-emerald-500" />}
        {!completed && <Clock className="w-4 h-4 text-slate-500" />}
      </div>
      <h4 className="font-bold text-slate-100 mb-2">{title}</h4>
      <ul className="space-y-1">
        {items.map((item, i) => (
          <li key={i} className={`text-sm flex items-center gap-2 ${completed ? 'text-slate-300' : 'text-slate-500'}`}>
            <div className={`w-1.5 h-1.5 rounded-full ${completed ? 'bg-amber-500' : 'bg-slate-600'}`} />
            {item}
          </li>
        ))}
      </ul>
    </motion.div>
  );
}

// ============================================
// INTEGRATION CARD
// ============================================
function IntegrationCard({ name, category, icon: Icon, description, delay }: {
  name: string;
  category: string;
  icon: React.ElementType;
  description: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.4 }}
      whileHover={{ y: -5, scale: 1.02, transition: { duration: 0.2 } }}
      className="p-5 bg-slate-900/60 border border-slate-800 rounded-xl hover:border-amber-500/30 transition-all group"
    >
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 bg-slate-800 rounded-xl flex items-center justify-center group-hover:bg-amber-500/20 transition-colors">
          <Icon className="w-6 h-6 text-slate-400 group-hover:text-amber-500 transition-colors" />
        </div>
        <div className="flex-1">
          <div className="text-xs text-amber-500 mb-1">{category}</div>
          <h4 className="font-semibold text-slate-100">{name}</h4>
          <p className="text-slate-400 text-sm mt-1">{description}</p>
        </div>
      </div>
    </motion.div>
  );
}

// ============================================
// LOGO CAROUSEL
// ============================================
function LogoCarousel() {
  const logos = [
    { name: 'Gómez & Asoc.', icon: Building2 },
    { name: 'Martínez Legal', icon: Scale },
    { name: 'Ruiz Abogados', icon: Gavel },
    { name: 'Bufete Central', icon: Landmark },
    { name: 'LegalPro', icon: Briefcase },
    { name: 'Justicia Digital', icon: Scale },
    { name: 'Lex Partners', icon: Users },
    { name: 'Derecho Avanzado', icon: Target },
    { name: 'Abogados Elite', icon: Award },
    { name: 'LegalTech Pro', icon: Cpu },
  ];

  return (
    <div className="relative overflow-hidden py-8">
      <div className="absolute left-0 top-0 bottom-0 w-32 bg-gradient-to-r from-slate-950 to-transparent z-10" />
      <div className="absolute right-0 top-0 bottom-0 w-32 bg-gradient-to-l from-slate-950 to-transparent z-10" />
      <motion.div
        animate={{ x: [0, -1920] }}
        transition={{ duration: 40, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
        className="flex gap-16 items-center"
      >
        {[...logos, ...logos, ...logos].map((logo, i) => (
          <div key={i} className="flex items-center gap-3 text-slate-500 hover:text-slate-300 transition-colors whitespace-nowrap">
            <logo.icon className="w-6 h-6" />
            <span className="font-semibold text-lg">{logo.name}</span>
          </div>
        ))}
      </motion.div>
    </div>
  );
}

// ============================================
// CALCULATOR COMPONENT
// ============================================
function LossCalculator() {
  const [hoursPerWeek, setHoursPerWeek] = useState(12);
  const [hourlyRate, setHourlyRate] = useState(180);
  const yearlyLoss = hoursPerWeek * hourlyRate * 52;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      className="bg-slate-900/80 backdrop-blur-xl border border-slate-700 rounded-3xl p-8 shadow-2xl"
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/20">
          <Calculator className="w-6 h-6 text-slate-950" />
        </div>
        <div>
          <h3 className="font-bold text-slate-100 text-lg">Calculadora de Pérdidas</h3>
          <p className="text-sm text-slate-400">Descubre tu ROI potencial</p>
        </div>
      </div>
      
      <div className="space-y-6">
        <div>
          <label className="block text-sm text-slate-400 mb-3">Horas semanales en administración</label>
          <input
            type="range"
            min="5"
            max="40"
            value={hoursPerWeek}
            onChange={(e) => setHoursPerWeek(parseInt(e.target.value))}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
          />
          <div className="flex justify-between mt-2 text-sm">
            <span className="text-slate-500">5h</span>
            <span className="font-mono text-amber-500 font-bold text-lg">{hoursPerWeek}h/semana</span>
            <span className="text-slate-500">40h</span>
          </div>
        </div>

        <div>
          <label className="block text-sm text-slate-400 mb-3">Tarifa hora (€)</label>
          <div className="flex gap-2 flex-wrap">
            {[100, 150, 180, 250, 300].map((rate) => (
              <button
                key={rate}
                onClick={() => setHourlyRate(rate)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  hourlyRate === rate 
                    ? 'bg-amber-500 text-slate-950' 
                    : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                }`}
              >
                {rate}€
              </button>
            ))}
          </div>
        </div>

        <div className="pt-6 border-t border-slate-700">
          <div className="text-sm text-slate-400 mb-2">Pérdida anual estimada:</div>
          <motion.div 
            key={yearlyLoss}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-5xl font-bold text-red-500 mb-2"
          >
            {yearlyLoss.toLocaleString('es-ES')}€
          </motion.div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-slate-500">Con Derecho.ERP:</span>
            <span className="text-emerald-500 font-bold">Ahorra hasta {Math.round(yearlyLoss * 0.85).toLocaleString('es-ES')}€</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ============================================
// PROCESS STEP COMPONENT
// ============================================
function ProcessStep({ number, title, description, icon: Icon, delay }: {
  number: number;
  title: string;
  description: string;
  icon: React.ElementType;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.5 }}
      className="relative"
    >
      <div className="flex flex-col items-center text-center">
        <motion.div 
          className="relative w-20 h-20 mb-6"
          whileHover={{ scale: 1.1, rotate: 5 }}
          transition={{ duration: 0.3 }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500/30 to-amber-600/10 rounded-2xl blur-xl" />
          <div className="relative w-full h-full bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl flex items-center justify-center border border-slate-700">
            <Icon className="w-8 h-8 text-amber-500" />
          </div>
          <div className="absolute -top-2 -right-2 w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center text-slate-950 font-bold text-sm">
            {number}
          </div>
        </motion.div>
        <h3 className="font-bold text-slate-100 text-lg mb-2">{title}</h3>
        <p className="text-slate-400 text-sm max-w-xs">{description}</p>
      </div>
    </motion.div>
  );
}

// ============================================
// SECURITY BADGE COMPONENT
// ============================================
function SecurityBadge({ icon: Icon, title, description }: {
  icon: React.ElementType;
  title: string;
  description: string;
}) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className="flex items-center gap-3 p-4 bg-slate-900/60 border border-slate-800 rounded-xl hover:border-emerald-500/30 transition-colors"
    >
      <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
        <Icon className="w-6 h-6 text-emerald-500" />
      </div>
      <div>
        <h4 className="font-semibold text-slate-100 text-sm">{title}</h4>
        <p className="text-slate-400 text-xs">{description}</p>
      </div>
    </motion.div>
  );
}

// ============================================
// COMPARISON TABLE COMPONENT
// ============================================
function ComparisonTable() {
  const features = [
    { name: 'Gestión de expedientes', derecho: true, competitors: 'Básica' },
    { name: 'Sincronización con tribunales', derecho: true, competitors: 'No' },
    { name: 'Memoria forense IA', derecho: true, competitors: 'No' },
    { name: 'Facturación integrada', derecho: true, competitors: 'Parcial' },
    { name: 'App móvil nativa', derecho: true, competitors: 'Web-only' },
    { name: 'Soporte 24/7 humano', derecho: true, competitors: 'Bot' },
    { name: 'Implementación', derecho: '48h', competitors: 'Semanas' },
    { name: 'Migración de datos', derecho: 'Incluida', competitors: 'Coste extra' },
  ];

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-slate-800">
            <th className="text-left py-4 px-4 text-slate-400 font-medium">Característica</th>
            <th className="text-center py-4 px-4">
              <div className="flex items-center justify-center gap-2">
                <Scale className="w-5 h-5 text-amber-500" />
                <span className="text-amber-500 font-bold">Derecho.ERP</span>
              </div>
            </th>
            <th className="text-center py-4 px-4 text-slate-400">Competencia</th>
          </tr>
        </thead>
        <tbody>
          {features.map((feature, i) => (
            <motion.tr
              key={i}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="border-b border-slate-800/50 hover:bg-slate-900/30 transition-colors"
            >
              <td className="py-4 px-4 text-slate-300">{feature.name}</td>
              <td className="py-4 px-4 text-center">
                {feature.derecho === true ? (
                  <CheckCircle className="w-5 h-5 text-emerald-500 mx-auto" />
                ) : (
                  <span className="text-emerald-500 font-medium">{feature.derecho}</span>
                )}
              </td>
              <td className="py-4 px-4 text-center text-slate-500">{feature.competitors}</td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ============================================
// METRIC CARD COMPONENT
// ============================================
function MetricCard({ value, label, sublabel, icon: Icon, delay }: {
  value: string;
  label: string;
  sublabel: string;
  icon: React.ElementType;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.5 }}
      whileHover={{ y: -5 }}
      className="p-6 bg-slate-900/60 border border-slate-800 rounded-2xl hover:border-amber-500/30 transition-all"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="w-12 h-12 bg-amber-500/10 rounded-xl flex items-center justify-center">
          <Icon className="w-6 h-6 text-amber-500" />
        </div>
        <div className="flex items-center gap-1 text-sm text-emerald-500">
          <TrendingUp className="w-4 h-4" />
          <span>+12%</span>
        </div>
      </div>
      <div className="text-3xl font-bold text-slate-100 mb-1">{value}</div>
      <div className="text-slate-400 text-sm">{label}</div>
      <div className="text-slate-600 text-xs mt-2">{sublabel}</div>
    </motion.div>
  );
}

// ============================================
// CASE STUDY CARD
// ============================================
function CaseStudyCard({ firm, sector, results, quote, image, delay }: {
  firm: string;
  sector: string;
  results: { metric: string; value: string }[];
  quote: string;
  image: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.5 }}
      whileHover={{ y: -8 }}
      className="p-6 bg-gradient-to-br from-slate-900/90 to-slate-900/50 border border-slate-800 rounded-2xl hover:border-amber-500/30 transition-all group"
    >
      <div className="flex items-center gap-4 mb-6">
        <div className="w-16 h-16 bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl flex items-center justify-center text-3xl border border-slate-700">
          {image}
        </div>
        <div>
          <h3 className="font-bold text-slate-100">{firm}</h3>
          <p className="text-amber-500 text-sm">{sector}</p>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4 mb-6">
        {results.map((result, i) => (
          <div key={i} className="text-center p-3 bg-slate-950/50 rounded-xl">
            <div className="text-xl font-bold text-emerald-500">{result.value}</div>
            <div className="text-xs text-slate-500">{result.metric}</div>
          </div>
        ))}
      </div>
      
      <blockquote className="text-slate-400 text-sm italic border-l-2 border-amber-500/30 pl-4">
        &ldquo;{quote}&rdquo;
      </blockquote>
    </motion.div>
  );
}

// ============================================
// WEBINAR CARD
// ============================================
function WebinarCard({ title, date, time, speaker, topic, attendees, delay }: {
  title: string;
  date: string;
  time: string;
  speaker: string;
  topic: string;
  attendees: number;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay, duration: 0.5 }}
      whileHover={{ y: -5 }}
      className="p-6 bg-slate-900/60 border border-slate-800 rounded-2xl hover:border-amber-500/30 transition-all group"
    >
      <div className="flex items-start justify-between mb-4">
        <div className="w-12 h-12 bg-amber-500/10 rounded-xl flex items-center justify-center">
          <Video className="w-6 h-6 text-amber-500" />
        </div>
        <span className="px-3 py-1 bg-emerald-500/10 text-emerald-500 text-xs font-medium rounded-full">
          Gratuito
        </span>
      </div>
      
      <h3 className="font-bold text-slate-100 mb-2 group-hover:text-amber-500 transition-colors">{title}</h3>
      <p className="text-slate-400 text-sm mb-4">{topic}</p>
      
      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <Calendar className="w-4 h-4 text-amber-500" />
          {date}
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <Clock className="w-4 h-4 text-amber-500" />
          {time}
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <Users className="w-4 h-4 text-amber-500" />
          {attendees} inscritos
        </div>
      </div>
      
      <div className="flex items-center gap-3 pt-4 border-t border-slate-800">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center text-xs font-bold text-slate-950">
          {speaker.charAt(0)}
        </div>
        <span className="text-sm text-slate-300">{speaker}</span>
      </div>
    </motion.div>
  );
}

// ============================================
// APP FEATURE COMPONENT
// ============================================
function AppFeature({ icon: Icon, title, description }: {
  icon: React.ElementType;
  title: string;
  description: string;
}) {
  return (
    <motion.div
      whileHover={{ x: 5 }}
      className="flex items-start gap-4 p-4 rounded-xl hover:bg-slate-800/50 transition-colors"
    >
      <div className="w-10 h-10 bg-amber-500/10 rounded-lg flex items-center justify-center flex-shrink-0">
        <Icon className="w-5 h-5 text-amber-500" />
      </div>
      <div>
        <h4 className="font-semibold text-slate-100 text-sm mb-1">{title}</h4>
        <p className="text-slate-400 text-xs">{description}</p>
      </div>
    </motion.div>
  );
}


// ============================================
// MAIN LANDING PAGE
// ============================================
export default function LandingPage() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [showChat, setShowChat] = useState(false);
  
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Data
  const stats = [
    { value: 500, suffix: '+', label: 'Despachos activos', icon: Building2 },
    { value: 2.5, suffix: 'M', label: 'Expedientes gestionados', icon: FolderOpen },
    { value: 35, suffix: '%', label: 'Aumento facturación media', icon: TrendingUp },
    { value: 48, suffix: 'h', label: 'Implementación', icon: Clock },
  ];

  const painPoints = [
    {
      icon: FolderOpen,
      title: 'Expedientes dispersos en múltiples carpetas',
      description: '45 minutos buscando entre locales, emails y USBs. El cliente espera mientras pierdes credibilidad.',
      cost: '187€ facturables perdidos',
    },
    {
      icon: Users,
      title: 'Falta de coordinación entre el equipo',
      description: 'Tres emails internos. Dos llamadas. Una hora perdida. El cliente percibe desorganización.',
      cost: 'Fuga de cliente: -3.200€/año',
    },
    {
      icon: Clock,
      title: 'Plazos de prescripción olvidados',
      description: 'El calendario de uno falló. El backup era un Post-it. Ahora hay consecuencias legales graves.',
      cost: 'Indemnización: 15.000€ + reputación',
    },
  ];

  const features = [
    { icon: Globe, title: 'Sincronización Tribunal', description: 'Conexión con e-CIFT, BOE y diarios oficiales. Plazos se actualizan automáticamente.', color: 'blue' as const },
    { icon: Search, title: 'Memoria Forense IA', description: 'Busca en todos tus escritos históricos por concepto jurídico, no por nombre de archivo.', color: 'purple' as const },
    { icon: BarChart3, title: 'Económicos Tiempo Real', description: 'Cada caso muestra rentabilidad hora real vs presupuestada. Detecta fugas al instante.', color: 'emerald' as const },
    { icon: ShieldCheck, title: 'Colaboración Segura', description: 'Acceso granular por rol. El practicante ve solo lo que debe, el partner ve todo.', color: 'amber' as const },
    { icon: FileText, title: 'Automación Documental', description: 'Genera escritos con datos pre-cargados. De 45 min a 3 min. Plantillas personalizables.', color: 'rose' as const },
    { icon: Bell, title: 'Alertas Inteligentes', description: 'Notificaciones antes de que un cliente se enfríe. Recupera el 23% de facturación perdida.', color: 'blue' as const },
    { icon: Zap, title: 'Workflows Automatizados', description: 'Crea flujos de trabajo personalizados que se ejecutan automáticamente según triggers.', color: 'amber' as const },
    { icon: Fingerprint, title: 'Firma Digital Integrada', description: 'Firma electrónica cualquier documento sin salir de la plataforma. Válida legalmente.', color: 'emerald' as const },
    { icon: Database, title: 'Backup Automático', description: 'Copias de seguridad en tiempo real en múltiples ubicaciones. Nunca pierdas nada.', color: 'purple' as const },
  ];

  const whyChooseUs = [
    { icon: Zap, title: 'Implementación Express', description: '48 horas y tu despacho está operativo. Sin downtime, sin migrañas.' },
    { icon: Heart, title: 'Soporte Humano Real', description: 'Expertos legal-tech que entienden tu negocio, no robots genéricos.' },
    { icon: Target, title: 'Diseñado por Abogados', description: 'Creado con feedback de 200+ despachos. Sabemos lo que necesitas.' },
    { icon: Award, title: 'Garantía de Resultados', description: 'Si no reduces horas admin en 30 días, te devolvemos el dinero.' },
  ];

  const team = [
    { name: 'Dr. Alejandro Torres', role: 'CEO & Fundador', bio: '20 años de experiencia en derecho corporativo y tecnología legal.', image: '👨‍💼', socials: { twitter: '#', linkedin: '#', email: '#' } },
    { name: 'Dra. Carmen Ruiz', role: 'Directora Legal', bio: 'Ex-magistrada especializada en transformación digital del sector.', image: '👩‍⚖️', socials: { linkedin: '#', email: '#' } },
    { name: 'Miguel Sánchez', role: 'CTO', bio: 'Ingeniero de software con pasión por la eficiencia legal.', image: '👨‍💻', socials: { twitter: '#', linkedin: '#', email: '#' } },
    { name: 'Laura Martínez', role: 'Head of Customer Success', bio: 'Experta en implementación de software en despachos.', image: '👩‍💼', socials: { linkedin: '#', email: '#' } },
  ];

  const roadmap = [
    { quarter: 'Q1 2024', title: 'Lanzamiento Plataforma', items: ['Dashboard ejecutivo', 'Gestión de expedientes', 'Calendario de plazos'], completed: true },
    { quarter: 'Q2 2024', title: 'Integraciones Core', items: ['Conexión e-CIFT', 'Sincronización BOE', 'API pública'], completed: true },
    { quarter: 'Q3 2024', title: 'Módulo IA', items: ['Memoria forense IA', 'Análisis predictivo', 'Chatbot legal'], completed: true },
    { quarter: 'Q4 2024', title: 'Mobile Apps', items: ['App iOS nativa', 'App Android nativa', 'Notificaciones push'], completed: false },
    { quarter: 'Q1 2025', title: 'Expansión Internacional', items: ['Soporte Portugal', 'Soporte Latinoamérica', 'Multi-idioma'], completed: false },
    { quarter: 'Q2 2025', title: 'Enterprise Suite', items: ['White-label completo', 'On-premise', 'Integraciones custom'], completed: false },
  ];

  const integrations = [
    { name: 'e-CIFT', category: 'Tribunales', icon: Globe, description: 'Sincronización directa con la plataforma judicial.' },
    { name: 'BOE', category: 'Legislación', icon: ScrollText, description: 'Alertas automáticas de cambios normativos.' },
    { name: 'Google Workspace', category: 'Productividad', icon: Mail, description: 'Integración completa con Gmail, Calendar y Drive.' },
    { name: 'Microsoft 365', category: 'Productividad', icon: Briefcase, description: 'Conecta con Outlook, Teams y OneDrive.' },
    { name: 'Stripe', category: 'Pagos', icon: CreditCard, description: 'Cobros automatizados y facturación recurrente.' },
    { name: 'Slack', category: 'Comunicación', icon: MessageCircle, description: 'Notificaciones y alertas en tiempo real.' },
    { name: 'DocuSign', category: 'Firma Digital', icon: FileSignature, description: 'Firma electrónica integrada en flujos de trabajo.' },
    { name: 'Zapier', category: 'Automatización', icon: Workflow, description: 'Conecta con 5,000+ aplicaciones más.' },
  ];

  const testimonials = [
    { name: 'María González', role: 'Socia Fundadora', firm: 'González & Asociados', content: 'Pasamos de perder expedientes constantemente a tener todo centralizado. Hemos aumentado nuestra facturación un 35% en solo 6 meses.', rating: 5, image: 'MG', featured: true },
    { name: 'Carlos Ruiz', role: 'Director Legal', firm: 'Ruiz Abogados', content: 'La sincronización con e-CIFT nos ha salvado de perder plazos críticos más de una vez. El ROI se pagó solo en la primera semana.', rating: 5, image: 'CR' },
    { name: 'Ana Martínez', role: 'Abogada Senior', firm: 'Martínez Legal', content: 'Finalmente un software que entiende cómo trabajamos los abogados. La búsqueda por conceptos jurídicos es una revolución.', rating: 5, image: 'AM' },
    { name: 'Javier López', role: 'Socio', firm: 'López & Partners', content: 'Implementación impecable en 48 horas. El equipo de soporte realmente entiende el sector legal.', rating: 5, image: 'JL' },
    { name: 'Patricia Soto', role: 'Directora General', firm: 'Soto Abogados', content: 'Hemos reducido el tiempo de gestión administrativa en un 60%. Ahora podemos dedicarnos a lo que realmente importa.', rating: 5, image: 'PS' },
  ];

  const faqs = [
    { question: '¿Es seguro con datos de clientes?', answer: 'Cifrado AES-256 en tránsito y en reposo. Servidores exclusivos en la UE (Frankfurt). Cumplimiento LOPD/GDPR por diseño, con acuerdos de tratamiento de datos específicos para despachos. Además, contamos con certificación ISO 27001.' },
    { question: '¿Y si somos solo 3 personas?', answer: 'Plan boutique escalable. Empiezas con lo esencial: gestión de expedientes, calendario de plazos y facturación integrada. Añades módulos cuando creces. Perfecto para despachos en crecimiento.' },
    { question: '¿Migrar los datos será un dolor?', answer: 'Nosotros migramos tus Excel, Word y PDFs existentes. Tú no tocas nada. Importación automatizada + revisión humana de nuestro equipo legal-tech. Garantía de migración completa o te devolvemos el dinero.' },
    { question: '¿Cuánto tiempo tarda la implementación?', answer: 'Implementación completa en 48 horas. Incluye migración de datos, configuración personalizada y capacitación del equipo. Empiezas a usarlo el mismo día. Soporte dedicado durante las primeras 2 semanas.' },
    { question: '¿Funciona en móvil y tablet?', answer: 'Sí, plataforma 100% responsive con apps nativas para iOS y Android. Accede a tus expedientes desde cualquier lugar, incluso en el juzgado. Modo offline disponible.' },
    { question: '¿Qué pasa si quiero cancelar?', answer: 'Sin permanencia. Puedes exportar todos tus datos en cualquier momento en formatos estándar (Excel, PDF, etc). Tu información siempre es tuya. Exportación completa garantizada.' },
  ];

  const blogPosts = [
    { title: 'Cómo reducir 10 horas semanales de administración en tu despacho', excerpt: 'Descubre las 5 tácticas que usan los despachos más eficientes para eliminar tareas repetitivas.', category: 'Productividad', date: '8 Feb 2026', readTime: '5 min', image: '⏱️', author: { name: 'Carmen Ruiz', avatar: 'CR' } },
    { title: 'GDPR en despachos de abogados: Guía completa 2026', excerpt: 'Todo lo que necesitas saber para cumplir con la normativa de protección de datos en tu práctica legal.', category: 'Compliance', date: '5 Feb 2026', readTime: '8 min', image: '🔒', author: { name: 'Alejandro Torres', avatar: 'AT' } },
    { title: 'El futuro de la abogacía: IA y automatización legal', excerpt: 'Cómo la inteligencia artificial está transformando el sector y cómo puedes aprovecharla.', category: 'Tecnología', date: '1 Feb 2026', readTime: '6 min', image: '🤖', author: { name: 'Miguel Sánchez', avatar: 'MS' } },
  ];

  const demoTabs = [
    { name: 'Dashboard', icon: BarChart3 },
    { name: 'Expedientes', icon: FolderOpen },
    { name: 'Calendario', icon: Clock },
    { name: 'Facturación', icon: CreditCard },
    { name: 'IA Legal', icon: Sparkles },
  ];

  const processSteps = [
    { number: 1, title: 'Demo Personalizada', description: 'Conoce la plataforma con un especialista que entiende tus necesidades específicas.', icon: Video },
    { number: 2, title: 'Migración de Datos', description: 'Nosotros importamos toda tu información histórica. Cero trabajo para tu equipo.', icon: UploadCloud },
    { number: 3, title: 'Configuración', description: 'Personalizamos workflows, plantillas y permisos según tu forma de trabajar.', icon: Settings },
    { number: 4, title: 'Capacitación', description: 'Formación completa para tu equipo con sesiones grabadas y documentación.', icon: BookOpen },
  ];

  const securityBadges = [
    { icon: ShieldPlus, title: 'Cifrado AES-256', description: 'En tránsito y reposo' },
    { icon: Server, title: 'Servidores UE', description: 'Frankfurt & Madrid' },
    { icon: FileCheck, title: 'ISO 27001', description: 'Certificación internacional' },
    { icon: Fingerprint, title: 'GDPR Compliant', description: 'LOPD española' },
    { icon: KeyRound, title: '2FA', description: 'Doble factor autenticación' },
    { icon: EyeOff, title: 'Auditoría Logs', description: 'Trazabilidad completa' },
  ];

  const metrics = [
    { value: '99.9%', label: 'Uptime garantizado', sublabel: 'SLA enterprise', icon: Activity },
    { value: '<200ms', label: 'Tiempo respuesta', sublabel: 'Media global', icon: Gauge },
    { value: '50M+', label: 'Documentos gestionados', sublabel: 'Y creciendo', icon: Database },
    { value: '4.9/5', label: 'Satisfacción cliente', sublabel: 'Basado en 500+ reviews', icon: Star },
  ];

  const caseStudies = [
    { firm: 'González & Asoc.', sector: 'Derecho Civil', results: [{ metric: 'Productividad', value: '+40%' }, { metric: 'Facturación', value: '+35%' }], quote: 'Derecho.ERP transformó completamente nuestra gestión diaria.', image: '⚖️' },
    { firm: 'TechLaw Partners', sector: 'Propiedad Intelectual', results: [{ metric: 'Tiempo admin', value: '-60%' }, { metric: 'Clientes nuevos', value: '+50%' }], quote: 'La automatización nos permitió escalar sin aumentar plantilla.', image: '💡' },
    { firm: 'Martínez Legal', sector: 'Derecho Laboral', results: [{ metric: 'Plazos cumplidos', value: '100%' }, { metric: 'Satisfacción', value: '98%' }], quote: 'Nunca más perdimos un plazo desde que usamos la sincronización.', image: '📋' },
  ];

  const webinars = [
    { title: 'Productividad Legal 2026', date: '15 Feb 2026', time: '16:00 CET', speaker: 'Dra. Carmen Ruiz', topic: 'Tácticas avanzadas de gestión del tiempo para abogados', attendees: 234 },
    { title: 'IA en el Derecho', date: '22 Feb 2026', time: '17:00 CET', speaker: 'Miguel Sánchez', topic: 'Cómo aprovechar la IA sin perder el toque humano', attendees: 189 },
    { title: 'Compliance Digital', date: '1 Mar 2026', time: '16:00 CET', speaker: 'Dr. Alejandro Torres', topic: 'Protección de datos y seguridad en despachos modernos', attendees: 156 },
  ];

  const appFeatures = [
    { icon: Smartphone, title: 'App Nativa iOS & Android', description: 'Experiencia fluida optimizada para cada plataforma' },
    { icon: WifiOff, title: 'Modo Offline', description: 'Trabaja sin conexión y sincroniza al recuperarla' },
    { icon: Bell, title: 'Notificaciones Push', description: 'Alertas instantáneas de plazos y mensajes' },
    { icon: Fingerprint, title: 'Face ID / Touch ID', description: 'Acceso seguro biométrico a tu información' },
    { icon: FileCheck, title: 'Escáner de Documentos', description: 'Digitaliza y sube documentos con la cámara' },
    { icon: Mic, title: 'Notas de Voz', description: 'Dicta memoriales y notas que se transcriben automáticamente' },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 overflow-x-hidden">
      {/* Progress Bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 to-amber-600 origin-left z-[100]"
        style={{ scaleX }}
      />

      {/* Particles Background */}
      <ParticlesBackground />

      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-0 left-1/4 w-[800px] h-[800px] bg-amber-500/5 rounded-full blur-[200px] animate-pulse" />
        <div className="absolute bottom-0 right-0 w-[600px] h-[600px] bg-emerald-500/5 rounded-full blur-[150px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] bg-blue-500/3 rounded-full blur-[250px]" />
        <div className="absolute top-1/3 right-1/4 w-[400px] h-[400px] bg-purple-500/5 rounded-full blur-[150px]" />
      </div>

      {/* Grid Pattern */}
      <div className="fixed inset-0 bg-[linear-gradient(rgba(255,255,255,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.015)_1px,transparent_1px)] bg-[size:80px_80px] pointer-events-none z-0" />

      {/* Navigation */}
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled ? 'bg-slate-950/90 backdrop-blur-xl border-b border-slate-800/50 shadow-lg shadow-black/20' : ''
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <motion.a href="#" whileHover={{ scale: 1.05 }} className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/20">
                <Scale className="w-6 h-6 text-slate-950" />
              </div>
              <span className="font-bold text-xl tracking-tight">DERECHO<span className="text-amber-500">.ERP</span></span>
            </motion.a>
            
            <div className="hidden lg:flex items-center gap-8">
              {['Producto', 'Solución', 'Características', 'Casos', 'Precios', 'Recursos'].map((item) => (
                <motion.a
                  key={item}
                  href={`#${item.toLowerCase()}`}
                  whileHover={{ y: -2 }}
                  className="text-sm text-slate-400 hover:text-amber-500 transition-colors"
                >
                  {item}
                </motion.a>
              ))}
            </div>
            
            <div className="hidden md:flex items-center gap-4">
              <Link to="/login">
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="text-sm text-slate-400 hover:text-slate-100 transition-colors">
                  Iniciar sesión
                </motion.button>
              </Link>
              <Link to="/register">
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="px-5 py-2.5 bg-amber-500 text-slate-950 font-semibold rounded-xl hover:bg-amber-400 transition-colors shadow-lg shadow-amber-500/20 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" />
                  Demo Gratis
                </motion.button>
              </Link>
            </div>

            <button className="lg:hidden p-2 text-slate-400 hover:text-slate-100" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="lg:hidden mt-4 pt-4 border-t border-slate-800 space-y-4 overflow-hidden"
              >
                {['Producto', 'Solución', 'Características', 'Casos', 'Precios', 'Recursos'].map((item) => (
                  <a key={item} href={`#${item.toLowerCase()}`} className="block text-slate-400 hover:text-amber-500">{item}</a>
                ))}
                <div className="pt-4 border-t border-slate-800 flex flex-col gap-3">
                  <Link to="/login" className="text-slate-400 hover:text-slate-100">Iniciar sesión</Link>
                  <Link to="/register" className="px-5 py-2.5 bg-amber-500 text-slate-950 font-semibold rounded-xl text-center">Demo Gratis</Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.nav>

      {/* HERO SECTION */}
      <section className="relative z-10 min-h-screen flex items-center pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-6 w-full">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div initial="hidden" animate="visible" variants={staggerContainer}>
              <motion.div variants={fadeInUp} className="inline-flex items-center gap-2 px-4 py-2 bg-amber-500/10 border border-amber-500/20 rounded-full mb-6">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span className="text-sm text-amber-500 font-medium">Sistema Operativo para Despachos Modernos</span>
              </motion.div>
              
              <motion.h1 variants={fadeInUp} className="text-4xl md:text-5xl lg:text-7xl font-bold leading-tight mb-6">
                Tu despacho factura{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600">
                  menos de lo que podría
                </span>
              </motion.h1>
              
              <motion.p variants={fadeInUp} className="text-lg text-slate-400 mb-4 max-w-xl">
                El 78% de los bufetes pierde <span className="text-slate-100 font-semibold">12.4 horas semanales</span> gestionando expedientes en Excel y carpetas dispersas.
              </motion.p>
              
              <motion.p variants={fadeInUp} className="text-2xl text-slate-200 font-bold mb-8">
                Esto te cuesta <span className="text-amber-500 font-mono">47.200€</span> al año
              </motion.p>

              <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row gap-4 mb-12">
                <Link to="/register">
                  <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="group px-8 py-4 bg-amber-500 text-slate-950 font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-amber-400 transition-all shadow-xl shadow-amber-500/25">
                    <Play className="w-5 h-5" />
                    Ver Demo en Vivo
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </motion.button>
                </Link>
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="px-8 py-4 border border-slate-700 text-slate-100 font-semibold rounded-xl hover:bg-slate-900/50 transition-colors flex items-center justify-center gap-2 backdrop-blur-sm">
                  <Calculator className="w-5 h-5 text-emerald-500" />
                  Calcular mi pérdida
                </motion.button>
              </motion.div>

              <motion.div variants={fadeInUp} className="flex flex-wrap items-center gap-6 text-sm text-slate-400">
                {['Implementación 48h', 'Sin migración manual', 'GDPR Compliant'].map((item) => (
                  <div key={item} className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-500" />
                    <span>{item}</span>
                  </div>
                ))}
              </motion.div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.3 }} className="relative">
              <div className="relative">
                <motion.div whileHover={{ y: -5 }} className="bg-slate-900/80 backdrop-blur-xl border border-slate-700 rounded-3xl overflow-hidden shadow-2xl shadow-amber-500/10">
                  <div className="bg-slate-950 px-5 py-4 border-b border-slate-800 flex items-center gap-3">
                    <div className="flex gap-2">
                      <div className="w-3 h-3 rounded-full bg-red-500" />
                      <div className="w-3 h-3 rounded-full bg-amber-500" />
                      <div className="w-3 h-3 rounded-full bg-emerald-500" />
                    </div>
                    <div className="ml-4 font-mono text-xs text-slate-500">DERECHO.ERP — Panel de Control</div>
                  </div>
                  
                  <div className="p-6 space-y-4">
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { label: 'EXPEDIENTES', value: '127', change: '+12', color: 'emerald' },
                        { label: 'PLAZOS', value: '8', change: '2 urgentes', color: 'amber' },
                        { label: 'FACTURACIÓN', value: '284K', change: '+31%', color: 'slate' },
                      ].map((stat) => (
                        <div key={stat.label} className="bg-slate-950/50 border border-slate-800 rounded-xl p-4">
                          <div className="text-[10px] text-slate-500 mb-1">{stat.label}</div>
                          <div className={`text-2xl font-bold text-${stat.color}-500`}>{stat.value}</div>
                          <div className={`text-[10px] text-${stat.color}-500/70`}>{stat.change}</div>
                        </div>
                      ))}
                    </div>
                    
                    <div className="bg-slate-950/50 border border-slate-800 rounded-xl p-4">
                      <div className="text-xs text-slate-500 mb-3">PIPELINE JURÍDICO</div>
                      <div className="grid grid-cols-4 gap-2">
                        {['Ingreso', 'Estudio', 'Activo', 'Cierre'].map((stage, i) => (
                          <div key={stage} className="space-y-2">
                            <div className="text-[9px] text-slate-500 uppercase">{stage}</div>
                            {[...Array(i === 1 ? 3 : i === 2 ? 2 : 1)].map((_, j) => (
                              <motion.div
                                key={j}
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.5 + (i * 0.1) + (j * 0.05) }}
                                className={`h-8 rounded-lg ${i === 1 ? 'bg-amber-500/20 border border-amber-500/30' : i === 2 ? 'bg-emerald-500/20 border border-emerald-500/30' : 'bg-slate-800'}`}
                              />
                            ))}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
                
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }} className="absolute -top-4 -right-4 bg-slate-900/90 backdrop-blur border border-emerald-500/30 rounded-xl p-4 shadow-xl">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-emerald-500" />
                    <span className="font-mono text-xs text-emerald-500">PLAZO GUARDADO</span>
                  </div>
                </motion.div>
                
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2 }} className="absolute -bottom-4 -left-4 bg-slate-900/90 backdrop-blur border border-amber-500/30 rounded-xl p-4 shadow-xl">
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5 text-amber-500" />
                    <span className="font-mono text-xs text-amber-500">ALERTA: 2 DÍAS</span>
                  </div>
                </motion.div>

                <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 1.4 }} className="absolute top-1/2 -right-8 bg-slate-900/90 backdrop-blur border border-blue-500/30 rounded-xl p-3 shadow-xl">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-blue-500" />
                    <span className="font-mono text-xs text-blue-500">IA ACTIVA</span>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* STATS SECTION */}
      <section className="relative z-10 py-16 border-y border-slate-800/50 bg-slate-950/50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <div className="flex justify-center mb-3">
                  <div className="w-14 h-14 bg-amber-500/10 rounded-2xl flex items-center justify-center">
                    <stat.icon className="w-7 h-7 text-amber-500" />
                  </div>
                </div>
                <div className="text-4xl md:text-5xl font-bold text-slate-100 mb-1">
                  {stat.value}{stat.suffix}
                </div>
                <div className="text-sm text-slate-400">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* LOGO CAROUSEL */}
      <section className="relative z-10 py-12">
        <div className="max-w-7xl mx-auto px-6 mb-8">
          <p className="text-center text-sm text-slate-500 uppercase tracking-wider">Confían en nosotros despachos líderes</p>
        </div>
        <LogoCarousel />
      </section>

      {/* PAIN POINTS SECTION */}
      <section id="problema" className="relative z-10 py-24">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={staggerContainer} className="text-center mb-16">
            <motion.div variants={fadeInUp} className="inline-flex items-center gap-2 px-4 py-2 bg-red-500/10 border border-red-500/20 rounded-full mb-6">
              <XCircle className="w-4 h-4 text-red-500" />
              <span className="text-sm text-red-500 font-medium">EL CAOS ACTUAL</span>
            </motion.div>
            <motion.h2 variants={fadeInUp} className="text-3xl md:text-5xl font-bold mb-6">
              No es que seas desorganizado.<br />
              <span className="text-slate-500">Las herramientas tradicionales no fueron diseñadas para la abogacía moderna.</span>
            </motion.h2>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={staggerContainer} className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto mb-16">
            {painPoints.map((pain, index) => (
              <PainCard key={index} {...pain} />
            ))}
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="max-w-md mx-auto">
            <LossCalculator />
          </motion.div>
        </div>
      </section>

      {/* WHY CHOOSE US SECTION */}
      <section className="relative z-10 py-24 bg-slate-900/30">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={staggerContainer} className="text-center mb-16">
            <motion.span variants={fadeInUp} className="text-sm text-amber-500 font-medium uppercase tracking-wider">Ventajas Competitivas</motion.span>
            <motion.h2 variants={fadeInUp} className="text-3xl md:text-5xl font-bold mt-4">
              ¿Por qué los mejores{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-600">eligen Derecho.ERP?</span>
            </motion.h2>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={staggerContainer} className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {whyChooseUs.map((item, index) => (
              <motion.div key={index} variants={fadeInUp} whileHover={{ y: -8 }} className="p-8 bg-slate-900/60 border border-slate-800 rounded-2xl hover:border-amber-500/30 transition-all group text-center">
                <motion.div whileHover={{ rotate: 360 }} transition={{ duration: 0.6 }} className="w-16 h-16 bg-gradient-to-br from-amber-500/20 to-amber-600/10 rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:shadow-lg group-hover:shadow-amber-500/20">
                  <item.icon className="w-8 h-8 text-amber-500" />
                </motion.div>
                <h3 className="font-bold text-slate-100 mb-3 text-lg">{item.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{item.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* PROCESS SECTION */}
      <section id="solucion" className="relative z-10 py-24">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="text-center mb-16">
            <motion.span variants={fadeInUp} className="text-sm text-amber-500 font-medium uppercase tracking-wider">Proceso de Implementación</motion.span>
            <motion.h2 variants={fadeInUp} className="text-3xl md:text-5xl font-bold mt-4">
              De tu caos actual a{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-600">despacho eficiente</span>
              <br />en 4 pasos
            </motion.h2>
          </motion.div>

          <div className="grid md:grid-cols-4 gap-8 relative">
            <div className="hidden md:block absolute top-10 left-0 right-0 h-0.5 bg-gradient-to-r from-slate-800 via-amber-500/30 to-slate-800" />
            {processSteps.map((step, index) => (
              <ProcessStep key={index} {...step} delay={index * 0.1} />
            ))}
          </div>
        </div>
      </section>

      {/* DEMO PREVIEW SECTION */}
      <section className="relative z-10 py-24 bg-slate-900/30">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="text-center mb-12">
            <motion.span variants={fadeInUp} className="text-sm text-amber-500 font-medium uppercase tracking-wider">Producto</motion.span>
            <motion.h2 variants={fadeInUp} className="text-3xl md:text-5xl font-bold mt-4 mb-4">Conoce la plataforma</motion.h2>
            <motion.p variants={fadeInUp} className="text-slate-400 max-w-2xl mx-auto">Una interfaz intuitiva diseñada específicamente para el flujo de trabajo jurídico</motion.p>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="flex justify-center gap-2 mb-8 flex-wrap">
            {demoTabs.map((tab, index) => (
              <button
                key={tab.name}
                onClick={() => setActiveTab(index)}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
                  activeTab === index ? 'bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/20' : 'bg-slate-900 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.name}
              </button>
            ))}
          </motion.div>

          <motion.div key={activeTab} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.3 }} className="bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-3xl p-8 shadow-2xl">
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div>
                <h3 className="text-2xl font-bold text-slate-100 mb-4">
                  {activeTab === 0 && 'Dashboard Ejecutivo'}
                  {activeTab === 1 && 'Gestión de Expedientes'}
                  {activeTab === 2 && 'Calendario de Plazos'}
                  {activeTab === 3 && 'Facturación Inteligente'}
                  {activeTab === 4 && 'Asistente IA Legal'}
                </h3>
                <p className="text-slate-400 mb-6 leading-relaxed">
                  {activeTab === 0 && 'Visualiza el estado completo de tu despacho en tiempo real. KPIs, gráficos de rendimiento y alertas prioritarias en un solo vistazo.'}
                  {activeTab === 1 && 'Organiza todos tus casos con un sistema Kanban intuitivo. Arrastra expedientes entre estados, asigna responsables y haz seguimiento.'}
                  {activeTab === 2 && 'Nunca más pierdas un plazo. Sincronización automática con tribunales, alertas personalizables y calendario integrado.'}
                  {activeTab === 3 && 'Genera facturas en segundos, controla pagos pendientes y analiza la rentabilidad por cliente y tipo de asunto.'}
                  {activeTab === 4 && 'Utiliza nuestro asistente de IA entrenado con legislación española para buscar jurisprudencia y redactar documentos más rápido.'}
                </p>
                <ul className="space-y-3">
                  {['Interfaz intuitiva sin curva de aprendizaje', 'Datos actualizados en tiempo real', 'Accesible desde cualquier dispositivo', 'Exportación a PDF y Excel'].map((feature) => (
                    <li key={feature} className="flex items-center gap-3 text-slate-300">
                      <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-slate-950 rounded-2xl p-6 border border-slate-800">
                <div className="space-y-4">
                  {activeTab === 0 && (
                    <>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-slate-900 p-4 rounded-xl">
                          <div className="text-xs text-slate-500">Facturación Mes</div>
                          <div className="text-2xl font-bold text-emerald-500">€45.2K</div>
                        </div>
                        <div className="bg-slate-900 p-4 rounded-xl">
                          <div className="text-xs text-slate-500">Expedientes Nuevos</div>
                          <div className="text-2xl font-bold text-amber-500">12</div>
                        </div>
                      </div>
                      <div className="bg-slate-900 p-4 rounded-xl h-32 flex items-end gap-2">
                        {[40, 65, 45, 80, 55, 90, 70].map((h, i) => (
                          <div key={i} className="flex-1 bg-amber-500/30 rounded-t" style={{ height: `${h}%` }} />
                        ))}
                      </div>
                    </>
                  )}
                  {activeTab === 1 && (
                    <div className="space-y-2">
                      {['Caso Martínez vs. Seguros', 'Reclamación Laboral #2024-45', 'Divorcio García-Pérez'].map((case_, i) => (
                        <div key={i} className="bg-slate-900 p-3 rounded-xl flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`w-3 h-3 rounded-full ${i === 0 ? 'bg-emerald-500' : i === 1 ? 'bg-amber-500' : 'bg-slate-600'}`} />
                            <span className="text-sm text-slate-300">{case_}</span>
                          </div>
                          <span className="text-xs text-slate-500">{['Activo', 'Pendiente', 'Cierre'][i]}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {activeTab === 2 && (
                    <div className="grid grid-cols-7 gap-1">
                      {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d) => (
                        <div key={d} className="text-center text-xs text-slate-500 py-2">{d}</div>
                      ))}
                      {[...Array(28)].map((_, i) => (
                        <div key={i} className={`aspect-square rounded-lg flex items-center justify-center text-xs ${[5, 12, 18].includes(i) ? 'bg-amber-500 text-slate-950 font-bold' : [8, 22].includes(i) ? 'bg-emerald-500/20 text-emerald-500' : 'bg-slate-900 text-slate-400'}`}>
                          {i + 1}
                        </div>
                      ))}
                    </div>
                  )}
                  {activeTab === 3 && (
                    <div className="space-y-3">
                      <div className="bg-slate-900 p-4 rounded-xl">
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-slate-400">Facturado este mes</span>
                          <span className="text-emerald-500 font-bold">€45,200</span>
                        </div>
                        <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                          <div className="h-full w-3/4 bg-emerald-500 rounded-full" />
                        </div>
                      </div>
                      <div className="bg-slate-900 p-4 rounded-xl">
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-slate-400">Pendiente de cobro</span>
                          <span className="text-amber-500 font-bold">€12,800</span>
                        </div>
                        <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                          <div className="h-full w-1/4 bg-amber-500 rounded-full" />
                        </div>
                      </div>
                    </div>
                  )}
                  {activeTab === 4 && (
                    <div className="space-y-3">
                      <div className="bg-slate-900 p-4 rounded-xl">
                        <div className="flex items-center gap-2 mb-3">
                          <Sparkles className="w-5 h-5 text-amber-500" />
                          <span className="text-sm font-medium text-slate-300">Asistente IA</span>
                        </div>
                        <p className="text-sm text-slate-500">Busca jurisprudencia sobre responsabilidad civil en contratos de adhesión...</p>
                      </div>
                      <div className="bg-slate-800/50 p-4 rounded-xl">
                        <p className="text-sm text-slate-300">Encontré 12 sentencias relevantes del TS de 2024. ¿Quieres que analice alguna en particular o genero un informe comparativo?</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FEATURES GRID */}
      <section id="caracteristicas" className="relative z-10 py-24">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={staggerContainer} className="text-center mb-16">
            <motion.span variants={fadeInUp} className="text-sm text-amber-500 font-medium uppercase tracking-wider">Características</motion.span>
            <motion.h2 variants={fadeInUp} className="text-3xl md:text-5xl font-bold mt-4">
              Todo lo que necesita un{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-600">despacho moderno</span>
            </motion.h2>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={staggerContainer} className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <FeatureCard key={index} {...feature} />
            ))}
          </motion.div>
        </div>
      </section>

      {/* INTEGRATIONS SECTION */}
      <section className="relative z-10 py-24 bg-slate-900/30">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="text-center mb-16">
            <motion.span variants={fadeInUp} className="text-sm text-amber-500 font-medium uppercase tracking-wider">Integraciones</motion.span>
            <motion.h2 variants={fadeInUp} className="text-3xl md:text-5xl font-bold mt-4">
              Conectado con tus{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-600">herramientas favoritas</span>
            </motion.h2>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {integrations.map((integration, index) => (
              <IntegrationCard key={index} {...integration} delay={index * 0.05} />
            ))}
          </div>
        </div>
      </section>

      {/* COMPARISON SECTION */}
      <section className="relative z-10 py-24">
        <div className="max-w-5xl mx-auto px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="text-center mb-16">
            <motion.span variants={fadeInUp} className="text-sm text-amber-500 font-medium uppercase tracking-wider">Comparativa</motion.span>
            <motion.h2 variants={fadeInUp} className="text-3xl md:text-5xl font-bold mt-4">
              ¿Por qué{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-600">Derecho.ERP</span>
              {' '}vs otros?
            </motion.h2>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="bg-slate-900/60 border border-slate-800 rounded-3xl p-8">
            <ComparisonTable />
          </motion.div>
        </div>
      </section>

      {/* METRICS SECTION */}
      <section className="relative z-10 py-24 bg-slate-900/30">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="text-center mb-16">
            <motion.span variants={fadeInUp} className="text-sm text-amber-500 font-medium uppercase tracking-wider">Métricas</motion.span>
            <motion.h2 variants={fadeInUp} className="text-3xl md:text-5xl font-bold mt-4">
              Rendimiento{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-600">garantizado</span>
            </motion.h2>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {metrics.map((metric, index) => (
              <MetricCard key={index} {...metric} delay={index * 0.1} />
            ))}
          </div>
        </div>
      </section>

      {/* CASE STUDIES SECTION */}
      <section id="casos" className="relative z-10 py-24">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="text-center mb-16">
            <motion.span variants={fadeInUp} className="text-sm text-amber-500 font-medium uppercase tracking-wider">Casos de Éxito</motion.span>
            <motion.h2 variants={fadeInUp} className="text-3xl md:text-5xl font-bold mt-4">
              Resultados{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-600">reales</span>
            </motion.h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {caseStudies.map((study, index) => (
              <CaseStudyCard key={index} {...study} delay={index * 0.1} />
            ))}
          </div>
        </div>
      </section>

      {/* TEAM SECTION */}
      <section className="relative z-10 py-24 bg-slate-900/30">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="text-center mb-16">
            <motion.span variants={fadeInUp} className="text-sm text-amber-500 font-medium uppercase tracking-wider">Equipo</motion.span>
            <motion.h2 variants={fadeInUp} className="text-3xl md:text-5xl font-bold mt-4">
              Conoce al{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-600">equipo</span>
            </motion.h2>
            <motion.p variants={fadeInUp} className="text-slate-400 mt-4 max-w-2xl mx-auto">
              Un equipo apasionado por la tecnología y el derecho, trabajando para transformar el sector legal.
            </motion.p>
          </motion.div>

          <div className="grid md:grid-cols-4 gap-8">
            {team.map((member, index) => (
              <TeamMember key={index} {...member} delay={index * 0.1} />
            ))}
          </div>
        </div>
      </section>

      {/* ROADMAP SECTION */}
      <section className="relative z-10 py-24">
        <div className="max-w-4xl mx-auto px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="text-center mb-16">
            <motion.span variants={fadeInUp} className="text-sm text-amber-500 font-medium uppercase tracking-wider">Roadmap</motion.span>
            <motion.h2 variants={fadeInUp} className="text-3xl md:text-5xl font-bold mt-4">
              Nuestro{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-600">camino</span>
            </motion.h2>
          </motion.div>

          <div className="max-w-2xl mx-auto">
            {roadmap.map((item, index) => (
              <RoadmapItem key={index} {...item} delay={index * 0.1} isLast={index === roadmap.length - 1} />
            ))}
          </div>
        </div>
      </section>

      {/* SECURITY SECTION */}
      <section className="relative z-10 py-24 bg-slate-900/30">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="text-center mb-16">
            <motion.div variants={fadeInUp} className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full mb-6">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span className="text-sm text-emerald-500 font-medium">Seguridad Enterprise</span>
            </motion.div>
            <motion.h2 variants={fadeInUp} className="text-3xl md:text-5xl font-bold">
              Tus datos{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-emerald-600">protegidos</span>
            </motion.h2>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {securityBadges.map((badge, index) => (
              <SecurityBadge key={index} {...badge} />
            ))}
          </div>
        </div>
      </section>

      {/* MOBILE APP SECTION */}
      <section className="relative z-10 py-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer}>
              <motion.span variants={fadeInUp} className="text-sm text-amber-500 font-medium uppercase tracking-wider">Apps Móviles</motion.span>
              <motion.h2 variants={fadeInUp} className="text-3xl md:text-5xl font-bold mt-4 mb-6">
                Tu despacho{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-600">en tu bolsillo</span>
              </motion.h2>
              <motion.p variants={fadeInUp} className="text-slate-400 mb-8">
                Accede a tus expedientes, recibe alertas de plazos y comunica con clientes desde cualquier lugar. Apps nativas para iOS y Android.
              </motion.p>
              
              <div className="grid sm:grid-cols-2 gap-4 mb-8">
                {appFeatures.map((feature, index) => (
                  <AppFeature key={index} {...feature} />
                ))}
              </div>

              <motion.div variants={fadeInUp} className="flex gap-4">
                <button className="flex items-center gap-3 px-6 py-3 bg-slate-900 border border-slate-700 rounded-xl hover:border-amber-500/30 transition-colors">
                  <Download className="w-6 h-6 text-amber-500" />
                  <div className="text-left">
                    <div className="text-xs text-slate-500">Disponible en</div>
                    <div className="text-sm font-semibold text-slate-100">App Store</div>
                  </div>
                </button>
                <button className="flex items-center gap-3 px-6 py-3 bg-slate-900 border border-slate-700 rounded-xl hover:border-amber-500/30 transition-colors">
                  <Download className="w-6 h-6 text-emerald-500" />
                  <div className="text-left">
                    <div className="text-xs text-slate-500">Disponible en</div>
                    <div className="text-sm font-semibold text-slate-100">Google Play</div>
                  </div>
                </button>
              </motion.div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 50 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} className="relative">
              <div className="relative mx-auto w-64 h-[500px] bg-slate-900 rounded-[3rem] border-8 border-slate-800 shadow-2xl overflow-hidden">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-800 rounded-b-2xl" />
                <div className="p-4 pt-8 h-full">
                  <div className="bg-slate-800 rounded-2xl p-4 mb-4">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center">
                        <Scale className="w-4 h-4 text-slate-950" />
                      </div>
                      <span className="font-semibold text-sm">Derecho.ERP</span>
                    </div>
                    <div className="space-y-2">
                      <div className="bg-slate-700/50 rounded-lg p-2">
                        <div className="text-[10px] text-slate-400">Próximo plazo</div>
                        <div className="text-xs text-amber-500">Mañana, 10:00</div>
                      </div>
                      <div className="bg-slate-700/50 rounded-lg p-2">
                        <div className="text-[10px] text-slate-400">Expedientes hoy</div>
                        <div className="text-xs text-emerald-500">5 actualizaciones</div>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    {['Caso Martínez', 'Reclamación #45', 'Divorcio Pérez'].map((item, i) => (
                      <div key={i} className="bg-slate-800/50 rounded-xl p-3 flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${i === 0 ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                        <span className="text-xs text-slate-300 flex-1">{item}</span>
                        <ChevronRight className="w-4 h-4 text-slate-500" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="relative z-10 py-24 bg-slate-900/30">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="text-center mb-16">
            <motion.span variants={fadeInUp} className="text-sm text-amber-500 font-medium uppercase tracking-wider">Testimonios</motion.span>
            <motion.h2 variants={fadeInUp} className="text-3xl md:text-5xl font-bold mt-4">
              Lo que dicen nuestros{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-600">clientes</span>
            </motion.h2>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="grid md:grid-cols-3 gap-6">
            {testimonials.slice(0, 3).map((testimonial, index) => (
              <TestimonialCard key={index} {...testimonial} />
            ))}
          </motion.div>
        </div>
      </section>

      {/* WEBINARS SECTION */}
      <section className="relative z-10 py-24">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="text-center mb-16">
            <motion.span variants={fadeInUp} className="text-sm text-amber-500 font-medium uppercase tracking-wider">Formación</motion.span>
            <motion.h2 variants={fadeInUp} className="text-3xl md:text-5xl font-bold mt-4">
              Webinars{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-600">gratuitos</span>
            </motion.h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {webinars.map((webinar, index) => (
              <WebinarCard key={index} {...webinar} delay={index * 0.1} />
            ))}
          </div>
        </div>
      </section>

      {/* BLOG SECTION */}
      <section className="relative z-10 py-24 bg-slate-900/30">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <motion.span variants={fadeInUp} className="text-sm text-amber-500 font-medium uppercase tracking-wider">Blog</motion.span>
              <motion.h2 variants={fadeInUp} className="text-3xl md:text-4xl font-bold mt-4">
                Recursos para tu{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-600">despacho</span>
              </motion.h2>
            </div>
            <motion.a variants={fadeInUp} href="#" className="inline-flex items-center gap-2 text-amber-500 hover:text-amber-400 font-medium">
              Ver todos los artículos <ArrowRight className="w-4 h-4" />
            </motion.a>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {blogPosts.map((post, index) => (
              <BlogCard key={index} {...post} delay={index * 0.1} />
            ))}
          </div>
        </div>
      </section>

      {/* PRICING SECTION */}
      <section id="precios" className="relative z-10 py-24">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="text-center mb-16">
            <motion.span variants={fadeInUp} className="text-sm text-amber-500 font-medium uppercase tracking-wider">Precios</motion.span>
            <motion.h2 variants={fadeInUp} className="text-3xl md:text-5xl font-bold mt-4">
              Planes que se adaptan a tu{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-600">crecimiento</span>
            </motion.h2>
            <motion.p variants={fadeInUp} className="text-slate-400 mt-4 max-w-2xl mx-auto">Empieza gratis y escala según necesites. Sin permanencia, cancela cuando quieras.</motion.p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto items-center">
            <PricingCard name="Boutique" price="99€" period="mes" description="Perfecto para despachos en crecimiento" features={['Hasta 3 usuarios', '100 expedientes', 'Gestión de plazos básica', 'Soporte por email', 'App móvil incluida']} cta="Empezar Gratis" delay={0} />
            <PricingCard name="Profesional" price="249€" period="mes" description="Para despachos establecidos" features={['Hasta 10 usuarios', 'Expedientes ilimitados', 'Sincronización e-CIFT', 'Automación documental', 'Soporte prioritario 24/7', 'API access', 'Memoria forense IA']} highlighted cta="Solicitar Demo" delay={0.1} />
            <PricingCard name="Enterprise" price="Personalizado" period="" description="Solución a medida para grandes firmas" features={['Usuarios ilimitados', 'White-label disponible', 'Integraciones custom', 'Dedicated success manager', 'SLA garantizado', 'On-premise opcional', 'Formación in-house']} cta="Contactar Ventas" delay={0.2} />
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="relative z-10 py-24 bg-slate-900/30">
        <div className="max-w-3xl mx-auto px-6">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="text-center mb-16">
            <motion.span variants={fadeInUp} className="text-sm text-amber-500 font-medium uppercase tracking-wider">FAQ</motion.span>
            <motion.h2 variants={fadeInUp} className="text-3xl md:text-4xl font-bold mt-4">Preguntas frecuentes</motion.h2>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={staggerContainer} className="space-y-4">
            {faqs.map((faq, index) => (
              <motion.div key={index} variants={fadeInUp}>
                <FAQItem {...faq} />
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* NEWSLETTER SECTION */}
      <section className="relative z-10 py-24">
        <div className="max-w-4xl mx-auto px-6">
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="bg-gradient-to-br from-slate-900 to-slate-900/50 border border-slate-800 rounded-3xl p-12 text-center">
            <Mail className="w-12 h-12 text-amber-500 mx-auto mb-6" />
            <h2 className="text-3xl font-bold text-slate-100 mb-4">Mantente al día</h2>
            <p className="text-slate-400 mb-8 max-w-lg mx-auto">Recibe consejos de productividad legal, novedades del sector y actualizaciones de la plataforma.</p>
            <form className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input type="email" placeholder="tu@email.com" className="flex-1 px-6 py-4 bg-slate-950 border border-slate-800 rounded-xl text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500 transition-colors" />
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} type="submit" className="px-8 py-4 bg-amber-500 text-slate-950 font-bold rounded-xl hover:bg-amber-400 transition-colors">Suscribirse</motion.button>
            </form>
          </motion.div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative z-10 py-24 bg-slate-900/30">
        <div className="max-w-5xl mx-auto px-6">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} className="bg-gradient-to-br from-amber-500 via-amber-500 to-amber-600 rounded-3xl p-12 md:p-16 text-center relative overflow-hidden">
            <div className="absolute inset-0 opacity-10">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(0,0,0,0.3)_1px,transparent_0)] bg-[size:24px_24px]" />
            </div>
            
            <div className="relative z-10">
              <motion.h2 initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-3xl md:text-5xl font-bold text-slate-950 mb-6">
                ¿Listo para transformar tu despacho?
              </motion.h2>
              <motion.p initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }} className="text-slate-800 mb-10 max-w-2xl mx-auto text-lg">
                Únete a más de 500 despachos que ya facturan más trabajando menos. Implementación en 48h, garantía de devolución de 30 días.
              </motion.p>
              <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/register">
                  <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="group px-8 py-4 bg-slate-950 text-amber-500 font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-slate-900 transition-all shadow-xl">
                    COMENZAR PRUEBA GRATIS
                    <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </motion.button>
                </Link>
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="px-8 py-4 bg-amber-400 text-slate-950 font-bold rounded-xl hover:bg-amber-300 transition-colors flex items-center justify-center gap-2">
                  <Phone className="w-5 h-5" />
                  Hablar con ventas
                </motion.button>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="relative z-10 border-t border-slate-800 py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-5 gap-12 mb-12">
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl flex items-center justify-center">
                  <Scale className="w-6 h-6 text-slate-950" />
                </div>
                <span className="font-bold text-xl">DERECHO<span className="text-amber-500">.ERP</span></span>
              </div>
              <p className="text-slate-400 text-sm mb-6 max-w-sm">El sistema operativo integral para despachos de abogados modernos. Gestión, productividad y crecimiento en una única plataforma.</p>
              <div className="flex items-center gap-4">
                {[Twitter, Linkedin, Github, Mail].map((Icon, i) => (
                  <a key={i} href="#" className="w-10 h-10 bg-slate-900 rounded-lg flex items-center justify-center text-slate-400 hover:text-amber-500 hover:bg-slate-800 transition-colors">
                    <Icon className="w-5 h-5" />
                  </a>
                ))}
              </div>
            </div>

            {[
              { title: 'Producto', links: ['Características', 'Integraciones', 'Precios', 'Roadmap', 'API'] },
              { title: 'Empresa', links: ['Sobre nosotros', 'Equipo', 'Blog', 'Carreras', 'Contacto'] },
              { title: 'Legal', links: ['Privacidad', 'Términos', 'Cookies', 'GDPR', 'Seguridad'] },
            ].map((column) => (
              <div key={column.title}>
                <h4 className="font-semibold text-slate-100 mb-6">{column.title}</h4>
                <ul className="space-y-3">
                  {column.links.map((link) => (
                    <li key={link}>
                      <a href="#" className="text-slate-400 hover:text-amber-500 transition-colors text-sm">{link}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="pt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="text-sm text-slate-500">© 2026 Derecho ERP. Todos los derechos reservados.</div>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
              Todos los sistemas operativos
            </div>
          </div>
        </div>
      </footer>

      {/* CHAT WIDGET */}
      <AnimatePresence>
        {showChat && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-24 right-6 z-50 w-80 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="bg-amber-500 p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-slate-950" />
                <span className="font-semibold text-slate-950">Soporte</span>
              </div>
              <button onClick={() => setShowChat(false)} className="text-slate-950 hover:text-slate-800">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 h-64 overflow-y-auto">
              <div className="bg-slate-800 rounded-xl p-3 mb-3">
                <p className="text-sm text-slate-300">¡Hola! 👋 ¿En qué puedo ayudarte hoy?</p>
              </div>
            </div>
            <div className="p-4 border-t border-slate-800">
              <input type="text" placeholder="Escribe tu mensaje..." className="w-full px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-500" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CHAT BUTTON */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setShowChat(!showChat)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-amber-500 text-slate-950 rounded-full flex items-center justify-center shadow-2xl shadow-amber-500/30 hover:bg-amber-400 transition-colors"
      >
        {showChat ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
      </motion.button>

      {/* BACK TO TOP */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: scrollYProgress.get() > 0.1 ? 1 : 0 }}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="fixed bottom-24 right-6 z-40 w-12 h-12 bg-slate-800 text-slate-100 rounded-full flex items-center justify-center shadow-xl hover:bg-slate-700 transition-colors"
      >
        <ArrowUp className="w-5 h-5" />
      </motion.button>
    </div>
  );
}
