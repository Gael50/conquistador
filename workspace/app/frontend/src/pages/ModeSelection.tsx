import { useNavigate } from 'react-router-dom';
import { User, Users, Globe, ChevronLeft } from 'lucide-react';

export default function ModeSelection() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-zinc-950 relative overflow-hidden font-sans text-zinc-100">
      {/* Dynamic Background Elements */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-zinc-800/20 via-zinc-950 to-zinc-950" />
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/5 rounded-full blur-[120px]" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-amber-500/5 rounded-full blur-[120px]" />

      {/* Top Bar */}
      <div className="absolute top-0 left-0 w-full p-8 z-20">
        <button 
          onClick={() => navigate('/')}
          className="flex items-center space-x-2 text-zinc-400 hover:text-white transition-colors group"
        >
          <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
          <span className="font-medium tracking-wide">Retour</span>
        </button>
      </div>

      <div className="z-10 flex flex-col items-center max-w-5xl w-full px-6 space-y-16">
        <h1 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white to-zinc-500 tracking-tight">
          CHOISIR UN MODE
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
          <ModeCard
            icon={<User className="w-12 h-12 mb-6 text-amber-500" />}
            title="SOLO"
            subtitle="+ IA"
            description="1 joueur vs Intelligence Artificielle. Conquérez le monde à votre rythme."
            onClick={() => navigate('/config/solo')}
            colorClass="hover:border-amber-500/50 hover:shadow-amber-500/10"
          />
          
          <ModeCard
            icon={<Users className="w-12 h-12 mb-6 text-blue-500" />}
            title="HOTSEAT"
            subtitle="LOCAL"
            description="2 à 5 joueurs sur le même écran. Jouez chacun votre tour."
            onClick={() => console.log('Hotseat config')}
            colorClass="hover:border-blue-500/50 hover:shadow-blue-500/10"
          />
          
          <ModeCard
            icon={<Globe className="w-12 h-12 mb-6 text-emerald-500" />}
            title="RÉSEAU"
            subtitle="EN LIGNE"
            description="2 à 5 joueurs en ligne. Affrontez vos amis ou le reste du monde."
            onClick={() => navigate('/lobby')}
            colorClass="hover:border-emerald-500/50 hover:shadow-emerald-500/10"
          />
        </div>
      </div>
    </div>
  );
}

function ModeCard({
  icon,
  title,
  subtitle,
  description,
  onClick,
  colorClass
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  description: string;
  onClick: () => void;
  colorClass: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`
        group relative flex flex-col items-center text-center p-10 
        bg-zinc-900/40 backdrop-blur-md border border-zinc-800 rounded-2xl
        transition-all duration-300 hover:-translate-y-2 hover:bg-zinc-800/60
        shadow-xl shadow-black/50 overflow-hidden cursor-pointer
        ${colorClass}
      `}
    >
      {/* Hover glow effect */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none">
        <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent" />
      </div>

      <div className="relative z-10 flex flex-col items-center">
        <div className="transform group-hover:scale-110 transition-transform duration-500 ease-out">
          {icon}
        </div>
        <h2 className="text-2xl font-black tracking-widest text-white mb-1">
          {title}
        </h2>
        <h3 className="text-sm font-semibold tracking-widest text-zinc-400 mb-6 uppercase">
          {subtitle}
        </h3>
        <p className="text-zinc-500 leading-relaxed max-w-[250px] group-hover:text-zinc-300 transition-colors">
          {description}
        </p>
      </div>
    </button>
  );
}
