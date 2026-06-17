import React, { forwardRef } from 'react';
import BrandLogo from './BrandLogo';

export interface MemoirScrollExportPosterProps {
  coverUrl: string;
  userName: string;
  department: string;
  greetingCount: number;
  helpCount: number;
  diningCount: number;
  peerAvatars: Array<{ id: string; avatar: string; name: string }>;
  departmentSegments: Array<{ label: string; percent: number; color: string; count: number }>;
  emotionItems: Array<{ label: string; count: number; color: string }>;
  emotionTotal: number;
  wishes: Array<{ id: string; text: string; rotate: number; color: string; border: string }>;
  moments: Array<{
    day: number;
    eventType: string;
    location: string;
    summary: string;
    note: string;
    avatarEmoji: string;
  }>;
  blessings: Array<{ senderName: string; content: string; isAnonymous: boolean }>;
  interestTags: string[];
}

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
    <span
      style={{
        display: 'inline-block',
        width: 4,
        height: 18,
        borderRadius: 999,
        background: 'linear-gradient(180deg, #5640DA 0%, #C7BFFF 100%)',
      }}
    />
    <h2
      style={{
        margin: 0,
        fontSize: 16,
        fontWeight: 800,
        color: '#3D2E8C',
        letterSpacing: '0.04em',
      }}
    >
      {children}
    </h2>
  </div>
);

const MemoirScrollExportPoster = forwardRef<HTMLDivElement, MemoirScrollExportPosterProps>(
  function MemoirScrollExportPoster(
    {
      coverUrl,
      userName,
      department,
      greetingCount,
      helpCount,
      diningCount,
      peerAvatars,
      departmentSegments,
      emotionItems,
      emotionTotal,
      wishes,
      moments,
      blessings,
      interestTags,
    },
    ref,
  ) {
    return (
      <div
        ref={ref}
        style={{
          width: 390,
          background: 'linear-gradient(180deg, #F7F2EA 0%, #FBF8F3 18%, #F5F0E8 100%)',
          fontFamily: '"DingTalk Sans", "Noto Sans SC", system-ui, sans-serif',
          color: '#1B1C1C',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            margin: 16,
            borderRadius: 28,
            overflow: 'hidden',
            border: '1.5px solid rgba(86, 64, 218, 0.12)',
            boxShadow: '0 24px 60px rgba(86, 64, 218, 0.12), inset 0 1px 0 rgba(255,255,255,0.8)',
            background: '#FFFCF7',
          }}
        >
          {/* Scroll top roll */}
          <div
            style={{
              height: 10,
              background: 'linear-gradient(90deg, #D4C4FF 0%, #F5EEDB 50%, #D4C4FF 100%)',
            }}
          />

          {/* Hero cover */}
          <div style={{ position: 'relative', height: 188 }}>
            <img
              src={coverUrl}
              alt=""
              crossOrigin="anonymous"
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(180deg, rgba(20,16,40,0.08) 0%, rgba(20,16,40,0.72) 100%)',
              }}
            />
            <div style={{ position: 'absolute', left: 24, right: 24, bottom: 22 }}>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 12px',
                  borderRadius: 999,
                  background: 'rgba(255,255,255,0.16)',
                  border: '1px solid rgba(255,255,255,0.24)',
                  marginBottom: 12,
                }}
              >
                <span style={{ fontSize: 11, fontWeight: 800, color: '#FFFFFF', letterSpacing: '0.08em' }}>
                  和·拍 · 90 天时光画卷
                </span>
              </div>
              <h1
                style={{
                  margin: '0 0 6px',
                  fontSize: 28,
                  lineHeight: 1.15,
                  fontWeight: 900,
                  color: '#FFFFFF',
                  letterSpacing: '0.02em',
                }}
              >
                {userName}
              </h1>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: 'rgba(255,255,255,0.88)' }}>
                {department} · 入职第 90 天 · 一路同行
              </p>
            </div>
          </div>

          <div style={{ padding: '24px 22px 28px' }}>
            {/* Stats */}
            <SectionTitle>相遇概览</SectionTitle>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 28 }}>
              {[
                { label: '打个招呼', value: greetingCount, unit: '次', bg: '#F3F0FF', color: '#5640DA', border: '#DDD9FF' },
                { label: '求助和答', value: helpCount, unit: '次', bg: '#FAFDF8', color: '#006C4C', border: '#D5ECC8' },
                { label: '午餐拼桌', value: diningCount, unit: '回', bg: '#FFF9F0', color: '#845000', border: '#F5EEDB' },
              ].map((item) => (
                <div
                  key={item.label}
                  style={{
                    borderRadius: 18,
                    padding: '14px 10px',
                    textAlign: 'center',
                    background: item.bg,
                    border: `1px solid ${item.border}`,
                  }}
                >
                  <div style={{ fontSize: 24, fontWeight: 900, color: item.color, lineHeight: 1 }}>
                    {item.value}
                    <span style={{ fontSize: 11, fontWeight: 800, marginLeft: 2 }}>{item.unit}</span>
                  </div>
                  <div style={{ marginTop: 6, fontSize: 10.5, fontWeight: 800, color: '#787586' }}>{item.label}</div>
                </div>
              ))}
            </div>

            {/* Peers */}
            <SectionTitle>并肩走来的同期</SectionTitle>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                padding: '16px 18px',
                borderRadius: 22,
                background: 'linear-gradient(135deg, #FAF8FF 0%, #FCFBFA 100%)',
                border: '1px solid #E8E4FF',
                marginBottom: 28,
              }}
            >
              <div style={{ display: 'flex' }}>
                {peerAvatars.slice(0, 6).map((peer, index) => (
                  <div
                    key={peer.id}
                    style={{
                      width: 36,
                      height: 36,
                      marginLeft: index === 0 ? 0 : -10,
                      borderRadius: '50%',
                      background: '#FFFFFF',
                      border: '2px solid #DDD9FF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 12,
                      fontWeight: 900,
                      color: '#5640DA',
                      boxShadow: '0 4px 10px rgba(86,64,218,0.08)',
                    }}
                  >
                    {peer.avatar}
                  </div>
                ))}
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 900, color: '#5640DA' }}>42 位同期新人</div>
                <div style={{ marginTop: 4, fontSize: 11, fontWeight: 700, color: '#787586' }}>实名连接与浅层交集</div>
              </div>
            </div>

            {/* Departments */}
            <SectionTitle>部门足迹</SectionTitle>
            <div
              style={{
                padding: '16px 18px',
                borderRadius: 22,
                background: '#FFFCF5',
                border: '1px solid #F0E7CF',
                marginBottom: 28,
              }}
            >
              <div style={{ display: 'flex', height: 10, borderRadius: 999, overflow: 'hidden', background: '#EDE9E0' }}>
                {departmentSegments.map((segment) => (
                  <div
                    key={segment.label}
                    style={{ width: `${segment.percent}%`, background: segment.color }}
                  />
                ))}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 12px', marginTop: 12 }}>
                {departmentSegments.map((segment) => (
                  <span key={segment.label} style={{ fontSize: 10.5, fontWeight: 800, color: '#474555' }}>
                    <span
                      style={{
                        display: 'inline-block',
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: segment.color,
                        marginRight: 5,
                      }}
                    />
                    {segment.label} {segment.percent}%
                  </span>
                ))}
              </div>
            </div>

            {/* Emotion */}
            <SectionTitle>90 天心情</SectionTitle>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: 10,
                marginBottom: 28,
              }}
            >
              {emotionItems.filter((item) => item.count > 0).map((item) => (
                <div
                  key={item.label}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 14px',
                    borderRadius: 16,
                    background: '#FFFFFF',
                    border: '1px solid #F0EBE4',
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11.5, fontWeight: 800, color: '#474555' }}>
                    <span style={{ width: 10, height: 10, borderRadius: '50%', background: item.color }} />
                    {item.label}
                  </span>
                  <span style={{ fontSize: 12, fontWeight: 900, color: '#1B1C1C' }}>
                    {Math.round((item.count / emotionTotal) * 100)}%
                  </span>
                </div>
              ))}
            </div>

            {/* Blessings sticky notes */}
            <SectionTitle>同期对你说</SectionTitle>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, marginBottom: 12 }}>
              {wishes.map((wish) => (
                <div
                  key={wish.id}
                  style={{
                    padding: '14px 12px',
                    borderRadius: 16,
                    background: wish.color,
                    border: `1px solid ${wish.border}`,
                    transform: `rotate(${wish.rotate}deg)`,
                    minHeight: 88,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 8px 18px rgba(27,28,28,0.05)',
                  }}
                >
                  <p
                    style={{
                      margin: 0,
                      fontSize: 10.5,
                      fontWeight: 800,
                      lineHeight: 1.55,
                      color: '#1B1C1C',
                      textAlign: 'center',
                    }}
                  >
                    {wish.text}
                  </p>
                </div>
              ))}
            </div>
            <div style={{ marginBottom: 28 }}>
              {blessings.slice(0, 3).map((blessing) => (
                <div
                  key={`${blessing.senderName}-${blessing.content.slice(0, 12)}`}
                  style={{
                    padding: '14px 16px',
                    borderRadius: 18,
                    background: '#FFFFFF',
                    border: '1px solid #EDE5D8',
                    marginBottom: 10,
                  }}
                >
                  <div style={{ fontSize: 10.5, fontWeight: 900, color: '#B45309', marginBottom: 6 }}>
                    {blessing.isAnonymous ? '一位同期' : blessing.senderName}
                  </div>
                  <p style={{ margin: 0, fontSize: 12, fontWeight: 700, lineHeight: 1.65, color: '#474555' }}>
                    “{blessing.content}”
                  </p>
                </div>
              ))}
            </div>

            {/* Timeline */}
            <SectionTitle>关键时刻</SectionTitle>
            <div style={{ position: 'relative', paddingLeft: 18, marginBottom: 28 }}>
              <div
                style={{
                  position: 'absolute',
                  left: 5,
                  top: 8,
                  bottom: 8,
                  width: 2,
                  background: 'repeating-linear-gradient(180deg, #DDD9FF 0 6px, transparent 6px 12px)',
                }}
              />
              {moments.map((moment) => (
                <div key={moment.day} style={{ position: 'relative', marginBottom: 16, paddingLeft: 16 }}>
                  <div
                    style={{
                      position: 'absolute',
                      left: -18,
                      top: 14,
                      width: 12,
                      height: 12,
                      borderRadius: '50%',
                      background: '#FFFFFF',
                      border: '2px solid #C7BFFF',
                      boxShadow: 'inset 0 0 0 3px #5640DA',
                    }}
                  />
                  <div
                    style={{
                      borderRadius: 20,
                      padding: '14px 16px',
                      background: '#FFFFFF',
                      border: '1px solid #ECE8FF',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 900,
                          color: '#5640DA',
                          background: '#FAF5FF',
                          border: '1px solid #DDD9FF',
                          borderRadius: 8,
                          padding: '3px 8px',
                        }}
                      >
                        D{moment.day}
                      </span>
                      <span style={{ fontSize: 11, fontWeight: 900, color: '#5C5C7A' }}>{moment.eventType}</span>
                      <span style={{ fontSize: 10, fontWeight: 700, color: '#A09BB7' }}>{moment.location}</span>
                    </div>
                    <p style={{ margin: '0 0 8px', fontSize: 12.5, fontWeight: 900, lineHeight: 1.5, color: '#1B1C1C' }}>
                      {moment.summary}
                    </p>
                    <p
                      style={{
                        margin: 0,
                        fontSize: 11,
                        fontWeight: 600,
                        lineHeight: 1.65,
                        color: '#787586',
                        borderLeft: '2px solid #EDE9FF',
                        paddingLeft: 10,
                        fontStyle: 'italic',
                      }}
                    >
                      “{moment.note}”
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Interest tags */}
            {interestTags.length > 0 && (
              <>
                <SectionTitle>同频标签</SectionTitle>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 28 }}>
                  {interestTags.map((tag) => (
                    <span
                      key={tag}
                      style={{
                        padding: '7px 12px',
                        borderRadius: 999,
                        background: '#F3F0FF',
                        border: '1px solid #DDD9FF',
                        fontSize: 11,
                        fontWeight: 800,
                        color: '#5640DA',
                      }}
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </>
            )}

            {/* Footer seal */}
            <div
              style={{
                marginTop: 8,
                paddingTop: 22,
                borderTop: '1px dashed rgba(86,64,218,0.18)',
                textAlign: 'center',
              }}
            >
              <div style={{ display: 'inline-flex', marginBottom: 12 }}>
                <BrandLogo className="h-14 w-14 rounded-[16px] shadow-[0_10px_24px_rgba(86,64,218,0.24)]" />
              </div>
              <p style={{ margin: '0 0 4px', fontSize: 13, fontWeight: 900, color: '#3D2E8C' }}>和·拍 · 钉钉工作台插件</p>
              <p style={{ margin: 0, fontSize: 10.5, fontWeight: 700, color: '#A09BB7', lineHeight: 1.6 }}>
                此画卷封存你前 90 天的相遇与成长
                <br />
                愿下一段路，仍有人与你同频同行
              </p>
            </div>
          </div>

          {/* Scroll bottom roll */}
          <div
            style={{
              height: 10,
              background: 'linear-gradient(90deg, #D4C4FF 0%, #F5EEDB 50%, #D4C4FF 100%)',
            }}
          />
        </div>
      </div>
    );
  },
);

export default MemoirScrollExportPoster;
