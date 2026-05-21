import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { Video, Clock, Users, Star, Calendar, Search } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import SessionBookingModal from '../components/booking/SessionBookingModal';
import { Avatar } from '../components/ui/Avatar';
import { Badge } from '../components/ui/Badge';

/* ── Styles ── */
const Page = styled.div`min-height:100vh;background:#f8fafc;padding-top:68px;`;

const TopBand = styled.div`
  background:linear-gradient(135deg,#1e1b4b 0%,#0f172a 100%);
  padding:2.5rem 1.5rem;position:relative;overflow:hidden;
  &::before{content:'';position:absolute;inset:0;
    background-image:linear-gradient(rgba(99,102,241,.05) 1px,transparent 1px),
      linear-gradient(90deg,rgba(99,102,241,.05) 1px,transparent 1px);
    background-size:40px 40px;pointer-events:none;}
`;
const TopInner = styled.div`max-width:1100px;margin:0 auto;position:relative;z-index:1;`;
const Eyebrow = styled.div`
  display:inline-flex;align-items:center;gap:.4rem;
  padding:.2rem .75rem;border-radius:9999px;
  background:rgba(99,102,241,.15);border:1px solid rgba(99,102,241,.25);
  color:#818cf8;font-size:.75rem;font-weight:600;margin-bottom:.875rem;
`;
const PageTitle = styled.h1`font-size:2rem;font-weight:900;letter-spacing:-.04em;color:#f8fafc;margin-bottom:.5rem;`;
const PageSub = styled.p`font-size:.9375rem;color:#64748b;margin:0;`;

const SearchRow = styled.div`margin-top:1.5rem;position:relative;max-width:420px;`;
const SearchIco = styled.div`position:absolute;left:12px;top:50%;transform:translateY(-50%);color:#64748b;display:flex;`;
const SearchInput = styled.input`
  width:100%;padding:.625rem .875rem .625rem 2.5rem;
  border-radius:.75rem;border:1px solid rgba(255,255,255,.1);
  background:rgba(255,255,255,.07);color:#f8fafc;font-size:.9rem;font-family:inherit;
  &::placeholder{color:#475569;}
  &:focus{outline:none;border-color:rgba(99,102,241,.4);}
`;

const Main = styled.div`max-width:1100px;margin:0 auto;padding:2rem 1.5rem;`;

const Grid = styled.div`
  display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:1.25rem;
`;

const MentorCard = styled(motion.div)`
  background:#fff;border:1px solid #e2e8f0;border-radius:1.125rem;overflow:hidden;
  transition:all .25s;
  &:hover{transform:translateY(-4px);box-shadow:0 16px 40px rgba(99,102,241,.12);border-color:rgba(99,102,241,.2);}
`;

const CardAccent = styled.div`
  height:4px;background:linear-gradient(90deg,#6366f1,#8b5cf6);
`;

const CardBody = styled.div`padding:1.375rem;`;

const MentorRow = styled.div`display:flex;align-items:center;gap:.875rem;margin-bottom:1rem;`;
const MentorInfo = styled.div`flex:1;`;
const MentorName = styled.div`font-size:.9375rem;font-weight:700;color:#0f172a;`;
const MentorSub = styled.div`font-size:.75rem;color:#94a3b8;margin-top:.1rem;`;

const SessionList = styled.div`
  margin-top: 1.25rem;
  border-top: 1px solid #e2e8f0;
  padding-top: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
`;

const SessionItem = styled.div`
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 0.75rem;
  padding: 0.875rem;
`;

const SessionDetails = styled.div`display:flex;flex-direction:column;gap:.4rem;margin-bottom:.75rem;`;
const DetailRow = styled.div`display:flex;align-items:center;gap:.5rem;font-size:.75rem;color:#475569;`;

const PriceRow = styled.div`
  display:flex;align-items:center;justify-content:space-between;
  margin-bottom:0.75rem;
`;
const PriceLabel = styled.div`font-size:.75rem;color:#94a3b8;font-weight:500;`;
const PriceVal = styled.div`font-size:.9375rem;font-weight:800;color:#0f172a;`;

const BookBtn = styled(motion.button)<{$booked?:boolean}>`
  width:100%;display:flex;align-items:center;justify-content:center;gap:.5rem;
  padding:.5rem;border-radius:.5rem;border:none;cursor:${p=>p.$booked?'default':'pointer'};
  font-family:inherit;font-weight:700;font-size:.8rem;transition:all .2s;
  background:${p=>p.$booked?'#f1f5f9':'linear-gradient(135deg,#6366f1,#8b5cf6)'};
  color:${p=>p.$booked?'#94a3b8':'#fff'};
  box-shadow:${p=>p.$booked?'none':'0 2px 8px rgba(99,102,241,.3)'};
`;

const MeetLink = styled.a`
  display:flex;align-items:center;justify-content:center;gap:.4rem;
  font-size:.75rem;font-weight:600;color:#6366f1;text-decoration:none;
  padding:.5rem;border-radius:.5rem;background:rgba(99,102,241,.06);
  border:1px solid rgba(99,102,241,.15);margin-top:.5rem;
  &:hover{background:rgba(99,102,241,.1);}
`;

const EmptyState = styled.div`text-align:center;padding:4rem 2rem;grid-column:1/-1;`;

const Mentors: React.FC = () => {
  const { user } = useAuth();
  const [mentorsData, setMentorsData] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [bookingModal, setBookingModal] = useState<{isOpen:boolean;mentorName:string;mentorAvatar:string;session?:any}>({isOpen:false,mentorName:'',mentorAvatar:''});
  const BACKEND = (import.meta as any).env?.VITE_BACKEND_URL || 'http://localhost:5000';

  const fetchSessions = async () => {
    try {
      const res = await fetch(`${BACKEND}/api/mentors`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      const data = await res.json();
      if (data.success) {
        setMentorsData(data.mentors);
      }
    } catch (err) { console.error(err); }
  };

  useEffect(() => { fetchSessions(); }, []);

  const filtered = mentorsData.filter(m =>
    m.mentor?.name?.toLowerCase().includes(search.toLowerCase()) ||
    (m.mentor?.skills && m.mentor.skills.some((sk:string) => sk.toLowerCase().includes(search.toLowerCase())))
  );

  return (
    <Page>
      <TopBand>
        <TopInner>
          <Eyebrow><Users size={12}/>Mentors</Eyebrow>
          <PageTitle>Find Your Mentor</PageTitle>
          <PageSub>Book a 1:1 session with expert mentors. Learn faster, grow smarter.</PageSub>
          <SearchRow>
            <SearchIco><Search size={16}/></SearchIco>
            <SearchInput placeholder="Search by mentor or topic…" value={search} onChange={e=>setSearch(e.target.value)}/>
          </SearchRow>
        </TopInner>
      </TopBand>

      <Main>
        <Grid>
          {filtered.length === 0 && (
            <EmptyState>
              <div style={{fontSize:'2.5rem',marginBottom:'1rem'}}>🎓</div>
              <h3 style={{color:'#0f172a',marginBottom:'.5rem'}}>No sessions available</h3>
              <p style={{color:'#64748b',fontSize:'.9rem'}}>Check back soon — mentors post new sessions regularly.</p>
            </EmptyState>
          )}

          {filtered.map((m, i) => (
            <MentorCard key={m.mentor._id} initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:.4,delay:i*.07}}>
              <CardAccent/>
              <CardBody>
                <MentorRow>
                  <Avatar name={m.mentor.name||'?'} size="md"/>
                  <MentorInfo>
                    <MentorName>{m.mentor.name}</MentorName>
                    <MentorSub>{m.mentor.title || 'Expert Mentor'}</MentorSub>
                  </MentorInfo>
                </MentorRow>
                
                {m.mentor.bio && (
                  <p style={{fontSize: '0.8125rem', color: '#64748b', marginBottom: '1rem', lineHeight: 1.5}}>
                    {m.mentor.bio}
                  </p>
                )}

                <SessionList>
                  <h4 style={{fontSize: '0.875rem', fontWeight: 700, color: '#0f172a'}}>Upcoming Sessions</h4>
                  
                  {(!m.sessions || m.sessions.length === 0) ? (
                    <div style={{fontSize: '0.8rem', color: '#94a3b8', fontStyle: 'italic'}}>No active sessions scheduled.</div>
                  ) : (
                    m.sessions.map((s:any) => (
                      <SessionItem key={s._id}>
                        <SessionDetails>
                          {s.topic && (
                            <DetailRow>
                              <Star size={12} color="#f59e0b"/>
                              <span style={{fontWeight:600,color:'#1e293b'}}>{s.topic}</span>
                            </DetailRow>
                          )}
                          <DetailRow>
                            <Calendar size={12} color="#6366f1"/>
                            {new Date(s.date).toLocaleDateString('en-US',{month:'short',day:'numeric'})}
                            {' · '}
                            {new Date(s.date).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}
                            {' · '}
                            <Clock size={12} color="#10b981"/> {s.duration}m
                          </DetailRow>
                        </SessionDetails>

                        <PriceRow>
                          <PriceLabel>Fee</PriceLabel>
                          <PriceVal>₹{s.price}</PriceVal>
                        </PriceRow>

                        {user?.role === 'student' && (
                          s.isBooked ? (
                            <BookBtn $booked disabled>✓ Booked</BookBtn>
                          ) : (
                            <BookBtn whileHover={{scale:1.02}} whileTap={{scale:.97}} onClick={()=>setBookingModal({isOpen:true,mentorName:m.mentor.name,mentorAvatar:m.mentor.name.charAt(0),session:{...s, mentor: m.mentor}})}>
                              <Video size={14}/> Book
                            </BookBtn>
                          )
                        )}

                        {user?.role === 'tutor' && user._id === m.mentor._id && (
                          <BookBtn $booked onClick={async()=>{
                            await fetch(`${BACKEND}/api/sessions/${s._id}/cancel`,{method:'PATCH',headers:{Authorization:`Bearer ${localStorage.getItem('token')}`}});
                            fetchSessions();
                          }}>Cancel</BookBtn>
                        )}

                        {s.isBooked && s.meetLink && (
                          <MeetLink href={s.meetLink} target="_blank" rel="noreferrer">
                            <Video size={12}/> Join Meet
                          </MeetLink>
                        )}
                      </SessionItem>
                    ))
                  )}
                </SessionList>

              </CardBody>
            </MentorCard>
          ))}
        </Grid>
      </Main>

      <SessionBookingModal
        isOpen={bookingModal.isOpen}
        mentorName={bookingModal.mentorName}
        mentorAvatar={bookingModal.mentorAvatar}
        session={bookingModal.session}
        onClose={()=>{setBookingModal({isOpen:false,mentorName:'',mentorAvatar:''});fetchSessions();}}
      />
    </Page>
  );
};

export default Mentors;
