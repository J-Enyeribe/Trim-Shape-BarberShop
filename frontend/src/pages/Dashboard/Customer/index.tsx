import type React from "react"
import { useEffect, useState } from "react"
import styled, { keyframes } from "styled-components"
import { getCurrentUser } from "../../../api/auth"
import OAuthLoader from "../../../components/atoms/Loader"
import { theme } from "../../../styles/theme"
import ConnectionIndicator from "../../../components/atoms/ConnectionIndicator"
import Typography from "../../../components/atoms/Typography"
import Button from "../../../components/atoms/Button"
import Card from "../../../components/atoms/Card"
import { useRealtimeQueue } from "../../../hooks/use-realtime-queue"
import { tokenApi, bookingApi } from "../../../api/services"
import Notification from "../../../components/atoms/Notification"
import { BarberSelectModal } from "./BarberSelectModal"
import { useRealtimeQueueSimple } from "../../../hooks/use-realtime-queue-simple"

// Styled Components
const pulse = keyframes`
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
`

const fadeIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`

const DashboardContainer = styled.div`
  width: 80%;
  max-width: 1400px;
  margin: 0 auto;
  padding: 2rem;
  background: linear-gradient(135deg, ${theme.colors.background} 0%, ${theme.colors.background}f5 100%);
  min-height: 100vh;
  animation: ${fadeIn} 0.6s ease-out;

  @media (max-width: 768px) {
    width: 95%;
    padding: 1rem;
  }
`

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 2.5rem;
  padding-bottom: 1.5rem;
  border-bottom: 2px solid ${theme.colors.primary}15;

  @media (max-width: 768px) {
    flex-direction: column;
    gap: 1rem;
    align-items: stretch;
  }
`

const HeaderContent = styled.div`
  flex: 1;
`

const HeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;

  @media (max-width: 768px) {
    justify-content: space-between;
  }
`

const MainGrid = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 2.5rem;

  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
`

const MainContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2rem;
`

const Sidebar = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`

const ActiveTokenCard = styled(Card)`
  position: relative;
  background: linear-gradient(135deg, ${theme.colors.primary}08 0%, ${theme.colors.primary}15 100%);
  border: 2px solid ${theme.colors.primary}25;
  border-left: 6px solid ${theme.colors.primary};
  overflow: hidden;
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    width: 100px;
    height: 100px;
    background: linear-gradient(45deg, ${theme.colors.primary}10, transparent);
    border-radius: 50%;
    transform: translate(30px, -30px);
  }
`

const TokenBadge = styled.div`
  background: linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primary}dd 100%);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: ${theme.borderRadius.md};
  font-size: 0.875rem;
  font-weight: 600;
  box-shadow: 0 4px 12px ${theme.colors.primary}40;
  position: relative;
  z-index: 1;
`

const StatsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.5rem;
  margin: 1.5rem 0;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
`

const StatItem = styled.div`
  text-align: center;
  padding: 1rem;
  border-radius: ${theme.borderRadius.lg};
  background: ${theme.colors.background};
  border: 1px solid ${theme.colors.primary}15;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 8px 25px ${theme.colors.primary}15;
    border-color: ${theme.colors.primary}30;
  }
`

const LiveIndicator = styled.div`
  width: 8px;
  height: 8px;
  background-color: ${theme.colors.success};
  border-radius: 50%;
  animation: ${pulse} 2s infinite;
  box-shadow: 0 0 10px ${theme.colors.success}60;
`

const ServiceGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`

const ServiceCard = styled(Card)<{ $disabled?: boolean }>`
  text-align: center;
  border: 2px solid ${theme.colors.primary}20;
  transition: all 0.3s ease;
  cursor: ${props => props.$disabled ? "not-allowed" : "pointer"};
  position: relative;
  overflow: hidden;
  opacity: ${props => props.$disabled ? 0.6 : 1};
  filter: ${props => props.$disabled ? "grayscale(0.5)" : "none"};
  
  &:hover {
    border-color: ${props => props.$disabled ? theme.colors.primary + "20" : theme.colors.primary + "50"};
    transform: ${props => props.$disabled ? "none" : "translateY(-4px)"};
    box-shadow: ${props => props.$disabled ? "none" : "0 12px 30px " + theme.colors.primary + "20"};
  }
  
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(90deg, transparent, ${theme.colors.primary}10, transparent);
    transition: left 0.5s ease;
  }
  
  &:hover::before {
    left: 100%;
  }
`

const ServiceIcon = styled.div`
  width: 56px;
  height: 56px;
  background: linear-gradient(135deg, ${theme.colors.primary}20, ${theme.colors.primary}30);
  border-radius: 50%;
  margin: 0 auto 1rem;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  transition: all 0.3s ease;
  position: relative;
  z-index: 1;

  ${ServiceCard}:hover & {
    transform: scale(1.1);
    background: linear-gradient(135deg, ${theme.colors.primary}40, ${theme.colors.primary}60);
  }
`

const AppointmentItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.25rem;
  background: ${theme.colors.background};
  border-radius: ${theme.borderRadius.lg};
  border: 1px solid ${theme.colors.primary}10;
  transition: all 0.3s ease;

  &:hover {
    transform: translateX(4px);
    box-shadow: 0 6px 20px ${theme.colors.primary}15;
    border-color: ${theme.colors.primary}25;
  }

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.75rem;
  }
`

const StatusBadge = styled.div<{ $status: string }>`
  background: ${props => 
    props.$status === "Completed" ? theme.colors.success :
    props.$status === "Upcoming" ? theme.colors.primary :
    theme.colors.secondary
  };
  color: white;
  padding: 0.375rem 0.875rem;
  border-radius: ${theme.borderRadius.md};
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`

const SidebarCard = styled(Card)`
  background: linear-gradient(135deg, ${theme.colors.background} 0%, ${theme.colors.primary}05 100%);
  border: 1px solid ${theme.colors.primary}15;
  transition: all 0.3s ease;

  &:hover {
    border-color: ${theme.colors.primary}30;
    box-shadow: 0 8px 25px ${theme.colors.primary}10;
  }
`

const BarberItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 0;
  border-bottom: 1px solid ${theme.colors.primary}10;
  transition: all 0.3s ease;

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background: ${theme.colors.primary}08;
    margin: 0 -1rem;
    padding-left: 1rem;
    padding-right: 1rem;
    border-radius: ${theme.borderRadius.md};
  }
`

const BarberStatus = styled.div<{ $status: string }>`
  background: ${props => 
    props.$status === "available" ? theme.colors.success :
    props.$status === "busy" ? theme.colors.secondary :
    theme.colors.textSecondary
  };
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: ${theme.borderRadius.md};
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: capitalize;
`

const ActionButtons = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 1rem;

  @media (max-width: 768px) {
    flex-direction: column;
  }
`

const CancelButton = styled(Button)`
  background: linear-gradient(135deg, ${theme.colors.textSecondary} 0%, ${theme.colors.textSecondary}dd 100%);
  color: white;
  border: none;
  
  &:hover {
    background: linear-gradient(135deg, ${theme.colors.textSecondary}dd 0%, ${theme.colors.textSecondary}bb 100%);
    transform: translateY(-1px);
  }
`

interface User {
  id: number;
  name: string;
  role: string;
}
interface Appointment {
  barberName: string;
  date: string;
  time: string;
  service: string;
  status: string;
}
export const CustomerDashboard: React.FC = () => {
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<User | null>(null)
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [selectedBarberId, setSelectedBarberId] = useState(0)
  const [isBarberModalOpen, setBarberModalOpen] = useState(false)

  const { queueData, barbers, isConnected, notifications, reconnect, clearNotifications } =
    useRealtimeQueue(selectedBarberId, user?.id?.toString())


  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("role")
    window.location.href = "/"
  }

  const handleLeaveQueue = async () => {
    if (!queueData.tokenId || queueData.tokenId === 0) {
      alert("You do not have an active token to cancel.");
      return;
    }
    try {
      await tokenApi.cancelToken(queueData.tokenId);
      alert("Successfully left the queue!");
      reconnect();
    } catch (err) {
      alert("Failed to leave queue. Please try again.");
    }
  }

    const handleJoinQueue = async (serviceName: string) => {
      if (!selectedBarberId) {
        alert("Please select a barber before joining the queue.");
        return;
      }
      if (!user?.id) {
        alert("User not loaded. Please refresh the page.");
        return;
      }
      if (queueData.tokenNumber > 0) {
        alert(`You already have an active token (#${queueData.tokenNumber}) for this barber.`);
        return;
      }
      if (queueData.connectionStatus === "connecting") {
        alert("Queue is currently loading. Please wait a moment.");
        return;
      }
      try {
        const userId = user.id;
        const barberId = selectedBarberId;
        await tokenApi.issueToken(userId, barberId);
        alert("Successfully joined the queue!");
        window.location.reload();
      } catch (err: any) {
        const message = err.response?.data?.message || "Failed to join queue. Please try again.";
        alert(message);
      }
    }

  const handleBookAppointment = async (serviceName: string) => {
    try {
      alert(`Booking appointment for ${serviceName}... This feature is coming soon!`);
    } catch (err) {
      alert("Failed to book appointment. Please try again.");
    }
  }

  useEffect(() => {

    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem("token")
        if (!token) {
          console.log("No token found")
          return
        }

        const response = await getCurrentUser()
        setUser(response.data.data)

        if (response.data.data.role === "CUSTOMER") {
          setAppointments([
            {
              barberName: "Mike Johnson",
              date: "2025-01-20",
              time: "11:00 AM",
              service: "Full Service",
              status: "Upcoming",
            },
            {
              barberName: "Sarah Wilson",
              date: "2025-01-15",
              time: "3:30 PM",
              service: "Quick Cut",
              status: "Completed",
            },
          ])
        }
      } catch (err) {
        console.error(err)
        handleLogout()
      } finally {
        setLoading(false)
      }
    }

    fetchUserData()
  }, [])

  // Ensure a valid barber is selected after barbers are loaded
  useEffect(() => {
    if (barbers && barbers.length > 0) {
      const exists = barbers.some(b => b.barberProfileId === selectedBarberId);
      if (!exists) {
        setSelectedBarberId(barbers[0].barberProfileId);
      }
    }
  }, [barbers, selectedBarberId]);

  if (loading) return <OAuthLoader />

  return (
    <DashboardContainer>
      {notifications.map((notification, index) => (
        <Notification key={index} message={notification} onClose={() => clearNotifications()} />
      ))}

      <Header>
        <HeaderContent>
<Typography 
    text={`Welcome back, ${user?.name}`} 
    variant="xxl" 
    weight="bold" 
    color={theme.colors.primary} 
  />
          <Typography
            text="Manage your appointments and track your queue position in real-time"
            variant="md"
            color={theme.colors.textSecondary}
            style={{ marginTop: "0.75rem", lineHeight: "1.6" }}
          />
        </HeaderContent>
        <HeaderActions>
          <ConnectionIndicator
            status={queueData.connectionStatus}
            lastUpdated={queueData.lastUpdated}
            onReconnect={reconnect}
          />
          <Button text="Logout" buttonVariant="outline" onClick={handleLogout} />
        </HeaderActions>
      </Header>

      <MainGrid>
        <MainContent>
          <ActiveTokenCard>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
              <Typography text="Your Current Status" variant="lg" weight="bold" />
              <TokenBadge>
                {queueData.tokenNumber > 0 ? `Token #${queueData.tokenNumber}` : "No Active Token"}
              </TokenBadge>
            </div>
            
            <StatsGrid>
              <StatItem>
                <Typography text="Position" variant="sm" color={theme.colors.textSecondary} />
                <Typography text={queueData.position > 0 ? `#${queueData.position}` : "—"} variant="xxl" weight="bold" color={theme.colors.primary} />
              </StatItem>
              <StatItem>
                <Typography text="Est. Wait" variant="sm" color={theme.colors.textSecondary} />
                <Typography text={queueData.estimatedWait > 0 ? `${queueData.estimatedWait} min` : "—"} variant="xxl" weight="bold" color={theme.colors.primary} />
              </StatItem>
              <StatItem>
                <Typography text="Barber" variant="sm" color={theme.colors.textSecondary} />
                <Typography text={queueData.barberName} variant="md" weight="bold" color={theme.colors.primary} />
              </StatItem>
            </StatsGrid>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "1.5rem" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <LiveIndicator />
                <Typography text="Live Updates Active" variant="xs" color={theme.colors.textSecondary} />
              </div>
               {queueData.tokenNumber > 0 && (
                 <CancelButton text="Leave Queue" onClick={handleLeaveQueue} />
               )}

            </div>
          </ActiveTokenCard>

          <Typography text="Available Services" variant="lg" weight="bold" style={{ marginTop: "1rem" }} />
           <ServiceGrid>
             <ServiceCard $disabled={queueData.tokenNumber > 0} onClick={() => handleJoinQueue("Full Service")}>
               <ServiceIcon>✂️</ServiceIcon>
               <Typography text="Full Service" variant="md" weight="bold" />
               <Typography text="Haircut, Shave & Massage" variant="sm" color={theme.colors.textSecondary} />
             </ServiceCard>
             <ServiceCard $disabled={queueData.tokenNumber > 0} onClick={() => handleJoinQueue("Quick Cut")}>
               <ServiceIcon>⚡</ServiceIcon>
               <Typography text="Quick Cut" variant="md" weight="bold" />
               <Typography text="Fast & Precise Trim" variant="sm" color={theme.colors.textSecondary} />
             </ServiceCard>
             <ServiceCard $disabled={queueData.tokenNumber > 0} onClick={() => handleJoinQueue("Beard Trim")}>
               <ServiceIcon>🧔</ServiceIcon>
               <Typography text="Beard Trim" variant="md" weight="bold" />
               <Typography text="Professional Shaping" variant="sm" color={theme.colors.textSecondary} />
             </ServiceCard>
             <ServiceCard $disabled={queueData.tokenNumber > 0} onClick={() => handleJoinQueue("Hair Color")}>
               <ServiceIcon>🎨</ServiceIcon>
               <Typography text="Hair Color" variant="md" weight="bold" />
               <Typography text="Premium Coloring" variant="sm" color={theme.colors.textSecondary} />
             </ServiceCard>
           </ServiceGrid>

        </MainContent>

        <Sidebar>
          <SidebarCard>
            <Typography text="Selected Barber" variant="md" weight="bold" style={{ marginBottom: "1rem" }} />
            <BarberItem>
              <div>
                <Typography text={barbers.find(b => b.barberProfileId === selectedBarberId)?.name ?? "No Barber Selected"} variant="md" weight="bold" />
                <Typography 
                  text={barbers.find(b => b.barberProfileId === selectedBarberId)?.shopName ?? "Please select a barber"} 
                  variant="sm" 
                  color={theme.colors.textSecondary} 
                />
              </div>
              <BarberStatus $status={barbers.find(b => b.barberProfileId === selectedBarberId)?.status ?? "unknown"}>
                {barbers.find(b => b.barberProfileId === selectedBarberId)?.status ?? "unknown"}
              </BarberStatus>
            </BarberItem>
            <ActionButtons>
              <Button 
                text="Change Barber" 
                buttonVariant="primary" 
                onClick={() => setBarberModalOpen(true)} 
                style={{ width: "100%" }} 
              />
            </ActionButtons>
          </SidebarCard>

          <SidebarCard>
            <Typography text="Your Appointments" variant="md" weight="bold" style={{ marginBottom: "1rem" }} />
            {appointments.length > 0 ? (
              appointments.map((apt, idx) => (
                <AppointmentItem key={idx}>
                  <div>
                    <Typography text={apt.barberName} variant="sm" weight="bold" />
                    <Typography text={`${apt.date} at ${apt.time}`} variant="xs" color={theme.colors.textSecondary} />
                    <Typography text={apt.service} variant="xs" />
                  </div>
                  <StatusBadge $status={apt.status}>{apt.status}</StatusBadge>
                </AppointmentItem>
              ))
            ) : (
              <Typography text="No upcoming appointments" variant="sm" color={theme.colors.textSecondary} style={{ textAlign: "center" }} />
            )}
          </SidebarCard>
        </Sidebar>
      </MainGrid>
      <BarberSelectModal 
        isOpen={isBarberModalOpen} 
        onClose={() => setBarberModalOpen(false)} 
        barbers={barbers} 
        selectedBarberId={selectedBarberId}
        onSelect={(id) => { setSelectedBarberId(id); setBarberModalOpen(false); }} 
      />
    </DashboardContainer>
  )
}

