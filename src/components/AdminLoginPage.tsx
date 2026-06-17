import React, { useState } from 'react';
import { ShieldCheck, KeyRound, QrCode, Smartphone, Info, RefreshCw, Eye, EyeOff } from 'lucide-react';
import BrandLogo from './BrandLogo';

interface AdminLoginPageProps {
  onLoginSuccess: () => void;
  toast: (msg: string) => void;
  embedded?: boolean;
}

export default function AdminLoginPage({ onLoginSuccess, toast, embedded = false }: AdminLoginPageProps) {
  const [loginMethod, setLoginMethod] = useState<'qrcode' | 'password'>('qrcode');
  const [username, setUsername] = useState('admin@hepai.com');
  const [password, setPassword] = useState('••••••••••••');
  const [showPassword, setShowPassword] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handlePasswordLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    setTimeout(() => {
      setIsSubmitting(false);
      toast("🔐 身份验证成功！正在通过钉钉安全级免登通道重定向...");
      onLoginSuccess();
    }, 1200);
  };

  const simulateQrScan = () => {
    setIsScanning(true);
    toast("📷 请使用手机端「钉钉app」扫描屏幕上的安全合规二维码");
    
    // Simulate successful scan in 2.5 seconds
    setTimeout(() => {
      setIsScanning(false);
      toast("🛡️ 扫码成功！正在进入 HRD 后台...");
      onLoginSuccess();
    }, 2500);
  };

  return (
    <div className={`w-full bg-slate-50 flex flex-col md:flex-row font-sans selection:bg-blue-500 selection:text-white antialiased ${
      embedded ? 'h-full min-h-0 overflow-hidden' : 'min-h-screen'
    }`}>
      
      {/* 1. LEFT SIDE: BRAND BRANDING WITH ABSTRACT GRAPHICS */}
      <div className="w-full md:w-[45%] bg-[#0F172A] border-r border-[#1E293B] text-white p-8 md:p-14 flex flex-col justify-between shrink-0 relative overflow-hidden">
        
        {/* Ambient Glows */}
        <div className="absolute top-[-20%] left-[-20%] w-[80%] h-[80%] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-[#5640DA]/10 rounded-full blur-[100px] pointer-events-none" />

        {/* LOGO AREA */}
        <div className="flex items-center gap-3 relative z-10 select-none">
          <BrandLogo variant="admin" className="h-9 w-9 rounded-xl shadow-lg" />
          <div>
            <h1 className="text-sm font-extrabold tracking-tight">和·拍 HRD Backstage</h1>
            <span className="text-[10px] text-slate-400 font-mono block">DingTalk Enterprise SaaS Platform</span>
          </div>
        </div>

        {/* COMPREHENSIVE TEXT SLOGAN & ENTERPRISE CONTEXT */}
        <div className="my-auto py-12 md:py-0 relative z-10 space-y-6">
          <div className="space-y-3">
            <span className="px-2.5 py-1 bg-blue-500/10 border border-blue-500/20 text-blue-400 font-bold rounded-lg text-[10px] uppercase tracking-widest inline-block">
              企业人才全周期融合
            </span>
            <h2 className="text-xl md:text-3xl font-black tracking-tight leading-snug font-display">
              解密新员工入职 90 天<br />
              <span className="bg-gradient-to-r from-blue-400 via-indigo-300 to-cyan-300 bg-clip-text text-transparent">组织协作与人文关怀</span>
            </h2>
          </div>

          <p className="text-xs md:text-sm text-slate-400 leading-relaxed font-normal max-w-sm">
            《和·拍》入职互助全景平台通过去标识化数据建模与钉钉微型群聊推荐，辅佐新人零打扰融入。安全、合规、零敏感。
          </p>

          {/* Quick Metrics previews for aesthetics */}
          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-800/80 max-w-sm">
            <div className="space-y-1">
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">本周平均激活比</span>
              <span className="text-sm font-extrabold text-slate-200 block font-mono">78.4% <span className="text-emerald-500 text-[10px] font-normal font-sans">↑</span></span>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">首周提问解决率</span>
              <span className="text-sm font-extrabold text-slate-200 block font-mono">96.5% <span className="text-emerald-500 text-[10px] font-normal font-sans">↑</span></span>
            </div>
          </div>
        </div>

        {/* BOTTOM METADATA SECURE NOTIFICATION */}
        <div className="text-[11px] text-slate-500 relative z-10 space-y-2 border-t border-slate-800/50 pt-5 mt-4 select-none">
          <div className="flex items-center gap-1.5 text-slate-400 font-bold">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>GDPR / 个人信息保护法 (PIPL) 严格合规</span>
          </div>
          <p className="leading-relaxed">
            本后台不上传聊天原本、不留存任何包含个人姓名与对话行为明文之机密信息。全链路安全脱敏已通过沙箱级隔离审计。
          </p>
        </div>

      </div>

      {/* 2. RIGHT SIDE: WHITE ENTERPRISE FORM WINDOW */}
      <div className={`flex-1 bg-white p-8 md:p-14 flex flex-col justify-between items-center h-full ${embedded ? 'min-h-0' : 'min-h-[500px]'}`}>
        
        {/* TOP AUX LINK */}
        <div className="w-full text-right text-xs text-slate-400 select-none pb-4">
          <span>需要技术支持？</span>
          <a href="mailto:support@hepai.com" className="text-blue-600 hover:underline ml-1 font-bold">寻求系统管理员解答</a>
        </div>

        {/* MAIN CONCENTRATED LOGIN BOX */}
        <div className="max-w-md w-full my-auto space-y-8 py-6">
          <div className="text-center space-y-2">
            <h3 className="text-2xl font-black tracking-tight text-slate-900">
              管理员安全登录
            </h3>
            <p className="text-xs text-slate-400">
              请登录您的 HR/HRD 专用账号或通过钉钉扫码进入后台进行看板调度
            </p>
          </div>

          {/* TWO METHOD SWITCH TAB */}
          <div className="bg-slate-100 p-1 rounded-xl flex items-center text-xs select-none border border-slate-200/50">
            <button
              onClick={() => setLoginMethod('qrcode')}
              className={`flex-1 py-2 rounded-lg font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                loginMethod === 'qrcode' 
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>钉钉扫码免密登录</span>
            </button>
            <button
              onClick={() => setLoginMethod('password')}
              className={`flex-1 py-2 rounded-lg font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                loginMethod === 'password' 
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>密码口令安全登录</span>
            </button>
          </div>

          {/* DYNAMIC FORM AREA */}
          {loginMethod === 'qrcode' ? (
            <div className="flex flex-col items-center space-y-5 animate-fade-in py-2">
              
              {/* QR Code Graphic Frame */}
              <div 
                onClick={simulateQrScan}
                className="group relative w-48 h-48 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 hover:border-blue-500 flex flex-col items-center justify-center cursor-pointer transition-all p-3 shadow-xs hover:shadow-md"
              >
                {isScanning ? (
                  <div className="absolute inset-0 bg-white/90 rounded-2xl flex flex-col items-center justify-center p-4">
                    <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mb-2" />
                    <span className="text-[11px] font-bold text-slate-600">正在与钉钉网关对齐信令...</span>
                    <span className="text-[9px] text-slate-400 mt-1">请勿关闭本页</span>
                  </div>
                ) : (
                  <>
                    {/* Simulated elegant static QR code graphic */}
                    <div className="w-36 h-36 bg-slate-900 rounded-lg p-2.5 flex items-center justify-center relative overflow-hidden">
                      <div className="grid grid-cols-4 gap-1.5 w-full h-full opacity-90">
                        {Array.from({ length: 16 }).map((_, i) => (
                          <div 
                            key={i} 
                            className={`rounded-xs ${
                              (i % 3 === 0 || i % 5 === 0) 
                                ? 'bg-white' 
                                : 'bg-transparent'
                            }`}
                          />
                        ))}
                      </div>

                      {/* Overriding QR anchors */}
                      <BrandLogo variant="admin" className="absolute top-2 left-2 h-10 w-10 rounded border-2 border-white" />
                      <div className="absolute top-2 right-2 w-10 h-10 bg-slate-950 border-4 border-white flex items-center justify-center font-bold text-[8px] text-slate-900" />
                      <div className="absolute bottom-2 left-2 w-10 h-10 bg-slate-900 border-4 border-white flex items-center justify-center font-bold text-[8px] text-slate-900" />
                      <div className="absolute bottom-2 right-2 w-10 h-10 bg-[#5640DA] rounded border-2 border-white" />

                      {/* Scanning visual laser line effect */}
                      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-blue-500 to-indigo-500 shadow-lg animate-bounce duration-[3000ms]" />
                    </div>
                    <div className="absolute inset-x-0 bottom-1 flex justify-center">
                      <span className="text-[9px] bg-blue-50 text-blue-600 font-bold px-1.5 py-0.2 rounded border border-blue-100 group-hover:scale-105 transition-all">
                        点击模拟扫码
                      </span>
                    </div>
                  </>
                )}
              </div>

              {/* Instructions detail */}
              <div className="text-center space-y-1">
                <span className="text-[11px] font-semibold text-slate-600 flex items-center justify-center gap-1">
                  <Smartphone className="w-3.5 h-3.5 text-slate-400" />
                  打开手机“钉钉app”，点击右上角 “扫一扫” 登录
                </span>
                <p className="text-[10px] text-slate-400">
                  扫码行为受企业网络防火墙保护，验证码每 120 秒自动刷新更替
                </p>
              </div>

            </div>
          ) : (
            <form onSubmit={handlePasswordLogin} className="space-y-4 animate-fade-in text-left">
              
              {/* Input 1: Account */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  HR 专属密码账户
                </label>
                <input 
                  type="email" 
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin@hepai.com"
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-blue-500 bg-slate-50"
                />
              </div>

              {/* Input 2: Password */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    授权口令安全锁
                  </label>
                  <button
                    type="button"
                    onClick={() => toast("授权口令为公司内部自动分配，若遗忘请至钉钉找 HRBP 自助申请申诉🔍")}
                    className="text-[11px] text-blue-600 hover:underline"
                  >
                    忘记授权口令？
                  </button>
                </div>

                <div className="relative">
                  <input 
                    type={showPassword ? "text" : "password"} 
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="请输入授权安全验证码锁"
                    className="w-full pl-3.5 pr-10 py-2.5 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-blue-500 bg-slate-50"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>安全对接认证中...</span>
                  </>
                ) : (
                  <span>进行安全验证登录</span>
                )}
              </button>

            </form>
          )}

        </div>

        {/* COMPLIANCE FOOTER AT THE VERY BOTTOM */}
        <div className="pt-8 border-t border-slate-100 w-full text-center space-y-1 select-none">
          <p className="text-[10px] text-slate-400 flex items-center justify-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-500" />
            <span>本系统已通过企业级数据安全认证，严格保障数据隐私</span>
          </p>
          <span className="text-[9px] text-slate-300 font-mono">
            和·拍安全基数 · DingTalk Crypt Core v1.4
          </span>
        </div>

      </div>

    </div>
  );
}
