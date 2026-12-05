"use client";

export default function IntroductionBox() {
    return(
        <div className="w-full h-[220px] rounded-xl overflow-hidden pl-6 pr-6 pt-6"
            style={{
                backgroundColor: "#000A17",
                backgroundImage: "url('/NeonBlueParticleWaveLandscape.png')",
                backgroundSize: "100% 120%",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
            }}>
                <p className="text-md text-white mb-2">
                    Welcome to AlphaLake
                </p>
                
                <h1 className="text-3xl font-bold text-white">
                    Your Financial Data & Analytics Platform
                </h1>

                <p className="text-lg text-white">
                    Analyze companies, compare performance, and get AI-powered investment insights.
                </p>
        </div>
    )
};

