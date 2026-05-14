import type React from "react"
import { useEffect, useState } from "react"
import styled, { keyframes } from "styled-components"
import { getCurrentUser } from "../../../api/auth"
import OAuthLoader from "../../../components/atoms/Loader"
import { tokenApi, bookingApi, barberApi } from "../../../api/services"
import { theme } from "../../../styles/theme"
import ConnectionIndicator from "../../../components/atoms/ConnectionIndicator"
import Typography from "../../../components/atoms/Typography"
import Button from "../../../components/atoms/Button"
import Card from "../../../components/atoms/Card"
import Notification from "../../../components/atoms/Notification"
import { useBarberQueue } from "../../../hooks/use-barber-queue"
import { BarberQueueItem } from "../../../types/token"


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
  grid-template-columns: 1fr 1fr;
  gap: 2.5rem;

  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
`

const LeftColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2rem;
`

const RightColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2rem;
`

const StatusCard = styled(Card)`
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

const StatusBadge = styled.div<{ $status: string }>`
  background: ${props => 
    props.$status === "available" ? `linear-gradient(135deg, ${theme.colors.success} 0%, ${theme.colors.success}dd 100%)` :
    props.$status === "busy" ? `linear-gradient(135deg, ${theme.colors.secondary} 0%, ${theme.colors.secondary}dd 100%)` :
    `linear-gradient(135deg, ${theme.colors.textSecondary} 0%, ${theme.colors.textSecondary}dd 100%)`
  };
  color: white;
  padding: 0.5rem 1rem;
  border-radius: ${theme.borderRadius.md};
  font-size: 0.875rem;
  font-weight: 600;
  box-shadow: 0 4px 12px ${props => 
    props.$status === "available" ? `${theme.colors.success}40` :
    props.$status === "busy" ? `${theme.colors.secondary}40` :
    `${theme.colors.textSecondary}40`
  };
  position: relative;
  z-index: 1;
  text-transform: capitalize;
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

const QueueItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.25rem;
  background: ${theme.colors.background};
  border-radius: ${theme.borderRadius.lg};
  border: 1px solid ${theme.colors.primary}10;
  transition: all 0.3s ease;
  margin-bottom: 1rem;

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

const CustomerInfo = styled.div`
  flex: 1;
`

const QueueActions = styled.div`
  display: flex;
  gap: 0.75rem;

  @media (max-width: 768px) {
    width: 100%;
    justify-content: space-between;
  }
`

const ActionButton = styled(Button)`
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  min-width: auto;
`

const CompactCard = styled(Card)`
  background: linear-gradient(135deg, ${theme.colors.background} 0%, ${theme.colors.primary}05 100%);
  border: 1px solid ${theme.colors.primary}15;
  transition: all 0.3s ease;

  &:hover {
    border-color: ${theme.colors.primary}30;
    box-shadow: 0 8px 25px ${theme.colors.primary}10;
  }
`

const QuickActions = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`

const QuickActionCard = styled(Card)`
  text-align: center;
  border: 2px solid ${theme.colors.primary}20;
  transition: all 0.3s ease;
  cursor: pointer;
  position: relative;
  overflow: hidden;

  &:hover {
    border-color: ${theme.colors.primary}50;
    transform: translateY(-2px);
    box-shadow: 0 8px 20px ${theme.colors.primary}20;
  }
`

const EarningsCard = styled(CompactCard)`
  background: linear-gradient(135deg, ${theme.colors.success}08 0%, ${theme.colors.success}15 100%);
  border-color: ${theme.colors.success}25;
`

const AppointmentItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  background: ${theme.colors.background};
  border-radius: ${theme.borderRadius.lg};
  border: 1px solid ${theme.colors.primary}10;
  transition: all 0.3s ease;
  margin-bottom: 0.75rem;

  &:hover {
    transform: translateX(2px);
    box-shadow: 0 4px 15px ${theme.colors.primary}10;
    border-color: ${theme.colors.primary}20;
  }

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
`

const TimeSlotBadge = styled.div`
  background: ${theme.colors.primary}15;
  color: ${theme.colors.primary};
  padding: 0.25rem 0.75rem;
  border-radius: ${theme.borderRadius.md};
  font-size: 0.75rem;
  font-weight: 600;
`

interface User {
  id: number;
  name: string;
  role: string;
}
interface Customer {
  tokenId: number;
  name: string;
  service: string;
  tokenNumber: string;
  startTime: string;
  estimatedDuration: string;
}
interface Appointment {
  time: string;
  customer: string;
  service: string;
  status: "completed" | "upcoming";
  duration: string;
}
export const BarberDashboard: React.FC = () => {
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<User | null>(null)
  const [barberStatus, setBarberStatus] = useState("available")
  const [barberProfileId, setBarberProfileId] = useState<number | null>(null)
  const [currentCustomer, setCurrentCustomer] = useState<Customer | null>(null)
  const [todayAppointments, setTodayAppointments] = useState<Appointment[]>([])
  const [earnings] = useState({ today: 145, week: 720, month: 2850 })
  const [profileLoading, setProfileLoading] = useState(false)

  const { 
    queue, 
    isConnected, 
    notifications, 
    reconnect, 
    clearNotifications, 
    callNextCustomer, 
    cancelToken,
    connectionStatus,
    lastUpdated 
  } = useBarberQueue(barberProfileId || 0)

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("role")
    window.location.href = "/"
  }

  const handleStatusChange = (status: string) => {
    setBarberStatus(status)
    // API call to update status would go here
  }

  const handleNextCustomer = async () => {
    if (!barberProfileId) return;
    try {
      await callNextCustomer();
      alert("Next customer called!");
    } catch (err) {
      alert("No customers in queue.");
    }
  }

  const handleCompleteService = async () => {
    if (!currentCustomer) {
      alert("No active customer to complete service for.");
      return;
    }
    try {
      // Use the actual tokenId from the current customer
      await bookingApi.completeBooking(currentCustomer.tokenId);
      alert("Service completed!");
      setCurrentCustomer(null);
    } catch (err) {
      alert("Failed to complete service. This might be because the customer was a walk-in token rather than a booking.");
    }
  }


  useEffect(() => {
    const fetchBarberData = async () => {
      try {
        const token = localStorage.getItem("token")
        if (!token) {
          console.log("No token found")
          return
        }

        const response = await getCurrentUser()
        setUser(response.data.data)

        if (response.data.data.role?.toUpperCase() === "BARBER") {
          setProfileLoading(true);
          try {
            console.log("Fetching all barbers to find profile for user:", response.data.data.id);
            const barbersRes = await barberApi.getAllBarbers();
            console.log("Barbers list received:", barbersRes.data);
            const profile = barbersRes.data.find((b: any) => Number(b.id) === Number(response.data.data.id));
            if (profile) {
              console.log("Found profile for barber. Profile ID:", profile.barberProfileId);
              setBarberProfileId(profile.barberProfileId);
            } else {
              console.error("Barber profile not found for user ID:", response.data.data.id);
            }
          } catch (err) {
            console.error("Failed to fetch barber profile", err);
          } finally {
            setProfileLoading(false);
          }
          
          // Derive current customer from the queue instead of mocking
          // We'll do this in a separate effect or after the queue is loaded
        }
      } catch (err) {
        console.error(err)
        handleLogout()
      } finally {
        setLoading(false)
      }
    }

    fetchBarberData()
  }, [])

  useEffect(() => {
    if (queue && queue.length > 0) {
      const firstCustomer = queue[0];
      setCurrentCustomer({
        tokenId: firstCustomer.id,
        name: firstCustomer.customer.name,
        service: firstCustomer.serviceName || "General Service",
        tokenNumber: firstCustomer.tokenNumber.toString(),
        startTime: new Date(firstCustomer.requestedAt).toLocaleTimeString(),
        estimatedDuration: "30 min",
      });
    } else {
      setCurrentCustomer(null);
    }
  }, [queue]);

  if (loading || profileLoading) return <OAuthLoader />

  return (
    <DashboardContainer>
      {notifications.map((notification, index) => (
        <Notification key={index} message={notification} onClose={() => clearNotifications()} />
      ))}

      <Header>
        <HeaderContent>
<Typography 
    text={`Welcome, ${user?.name}`} 
    variant="xxl" 
    weight="bold" 
    color={theme.colors.primary} 
  />
          <Typography
            text="Manage your queue, appointments, and track your earnings"
            variant="md"
            color={theme.colors.textSecondary}
            style={{ marginTop: "0.75rem", lineHeight: "1.6" }}
          />
        </HeaderContent>
        <HeaderActions>
           <ConnectionIndicator
             status={connectionStatus}
             lastUpdated={lastUpdated}
             onReconnect={reconnect}
           />
          <Button text="Logout" buttonVariant="outline" onClick={handleLogout} />
        </HeaderActions>
      </Header>

      <MainGrid>
        <LeftColumn>
          {/* Barber Status & Current Customer */}
          <StatusCard>
            <div style={{ 
              display: "flex", 
              justifyContent: "space-between", 
              alignItems: "center", 
              marginBottom: "1.5rem",
              position: "relative",
              zIndex: 1
            }}>
              <Typography text="Your Status" variant="lg" weight="bold" />
              <StatusBadge $status={barberStatus}>
                {barberStatus}
              </StatusBadge>
            </div>

            {currentCustomer ? (
              <>
                <div style={{ marginBottom: "1.5rem", position: "relative", zIndex: 1 }}>
                  <Typography text="Current Customer" variant="md" weight="bold" style={{ marginBottom: "0.75rem" }} />
                  <div style={{ 
                    background: theme.colors.background, 
                    padding: "1rem", 
                    borderRadius: theme.borderRadius.lg,
                    border: `1px solid ${theme.colors.primary}20`
                  }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.5rem" }}>
                      <Typography text={currentCustomer.name} variant="md" weight="bold" />
                      <Typography text={`Token: ${currentCustomer.tokenNumber}`} variant="sm" color={theme.colors.primary} weight="bold" />
                    </div>
                    <Typography text={currentCustomer.service} variant="sm" color={theme.colors.textSecondary} />
                    <div style={{ display: "flex", gap: "1rem", marginTop: "0.75rem" }}>
                      <Typography text={`Started: ${currentCustomer.startTime}`} variant="xs" color={theme.colors.textSecondary} />
                      <Typography text={`Duration: ${currentCustomer.estimatedDuration}`} variant="xs" color={theme.colors.textSecondary} />
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", gap: "1rem", position: "relative", zIndex: 1 }}>
                  <Button text="Complete Service" onClick={handleCompleteService} style={{ flex: 1 }} />
                  <Button text="Extend Time" buttonVariant="outline" style={{ flex: 1 }} />
                </div>
              </>
            ) : (
              <>
                <Typography text="No active customer" variant="md" color={theme.colors.textSecondary} style={{ marginBottom: "1.5rem", position: "relative", zIndex: 1 }} />
                <Button text="Call Next Customer" onClick={handleNextCustomer} style={{ width: "100%", position: "relative", zIndex: 1 }} />
              </>
            )}

            <div style={{ display: "flex", gap: "1rem", marginTop: "1.5rem", position: "relative", zIndex: 1 }}>
              <ActionButton 
                text="Available" 
                buttonVariant={barberStatus === "available" ? "primary" : "outline"}
                onClick={() => handleStatusChange("available")}
              />
              <ActionButton 
                text="On Break" 
                buttonVariant={barberStatus === "break" ? "primary" : "outline"}
                onClick={() => handleStatusChange("break")}
              />
              <ActionButton 
                text="Busy" 
                buttonVariant={barberStatus === "busy" ? "primary" : "outline"}
                onClick={() => handleStatusChange("busy")}
              />
            </div>
          </StatusCard>

          {/* Queue Management */}
          <CompactCard>
             <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.5rem" }}>
               <Typography text="Your Queue" variant="lg" weight="bold" />
               {isConnected && <LiveIndicator />}
               <Typography text={`${queue.length} waiting`} variant="sm" color={theme.colors.primary} weight="bold" />
             </div>
 
             <div style={{ maxHeight: "400px", overflowY: "auto" }}>
               {queue.map((item: BarberQueueItem, index) => (
                 <QueueItem key={item.id}>
                   <CustomerInfo>
                     <Typography text={`Customer: ${item.customer.name}`} variant="md" weight="medium" />
                     <Typography text={`Token: ${item.tokenNumber}`} variant="sm" color={theme.colors.primary} />
                     <Typography text={`Requested: ${new Date(item.requestedAt).toLocaleTimeString()}`} variant="sm" color={theme.colors.textSecondary} />
                   </CustomerInfo>
                   <QueueActions>
                     <ActionButton 
                       text="Call" 
                       buttonVariant="primary" 
                       onClick={() => callNextCustomer()} 
                     />
                     <ActionButton 
                       text="Skip" 
                       buttonVariant="outline" 
                       onClick={() => cancelToken(item.id)} 
                     />
                   </QueueActions>
                 </QueueItem>
               ))}
               
               {queue.length === 0 && (
                 <Typography text="No customers in queue" variant="sm" color={theme.colors.textSecondary} style={{ textAlign: "center", padding: "2rem" }} />
               )}
             </div>
          </CompactCard>

          {/* Quick Actions */}
          <CompactCard>
            <Typography text="Quick Actions" variant="lg" weight="bold" style={{ marginBottom: "1.5rem" }} />
            <QuickActions>
              <QuickActionCard>
                <div style={{ padding: "1rem" }}>
                  <Typography text="📞" variant="xl" style={{ marginBottom: "0.5rem" }} />
                  <Typography text="Call Next" variant="sm" weight="bold" />
                </div>
              </QuickActionCard>
              <QuickActionCard>
                <div style={{ padding: "1rem" }}>
                  <Typography text="⏸️" variant="xl" style={{ marginBottom: "0.5rem" }} />
                  <Typography text="Take Break" variant="sm" weight="bold" />
                </div>
              </QuickActionCard>
            </QuickActions>
          </CompactCard>
        </LeftColumn>

        <RightColumn>
          {/* Earnings */}
          <EarningsCard>
            <Typography text="Today's Earnings" variant="lg" weight="bold" style={{ marginBottom: "1.5rem" }} />
<StatsGrid>
               <StatItem>
                 <Typography text={`KES ${earnings.today}`} variant="xl" weight="bold" color={theme.colors.success} />
                 <Typography text="Today" variant="sm" color={theme.colors.textSecondary} />
               </StatItem>
               <StatItem>
                 <Typography text={`KES ${earnings.week}`} variant="xl" weight="bold" color={theme.colors.success} />
                 <Typography text="This Week" variant="sm" color={theme.colors.textSecondary} />
               </StatItem>
               <StatItem>
                 <Typography text={`KES ${earnings.month}`} variant="xl" weight="bold" color={theme.colors.success} />
                 <Typography text="Month" variant="sm" color={theme.colors.textSecondary} />
               </StatItem>
             </StatsGrid>
          </EarningsCard>

          {/* Today's Appointments */}
          <CompactCard>
            <Typography text="Today's Schedule" variant="lg" weight="bold" style={{ marginBottom: "1.5rem" }} />
            <div>
              {todayAppointments.map((appointment, index) => (
                <AppointmentItem key={index}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "0.25rem" }}>
                      <TimeSlotBadge>{appointment.time}</TimeSlotBadge>
                      <Typography text={appointment.customer} variant="sm" weight="bold" />
                    </div>
                    <Typography text={`${appointment.service} • ${appointment.duration}`} variant="xs" color={theme.colors.textSecondary} />
                  </div>
                  <div style={{
                    width: "8px",
                    height: "8px",
                    borderRadius: "50%",
                    backgroundColor: appointment.status === "completed" ? theme.colors.success : 
                                   appointment.status === "upcoming" ? theme.colors.primary : 
                                   theme.colors.secondary
                  }} />
                </AppointmentItem>
              ))}
            </div>
          </CompactCard>

          {/* Performance Stats */}
          <CompactCard>
            <Typography text="Performance Stats" variant="lg" weight="bold" style={{ marginBottom: "1.5rem" }} />
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Typography text="Customers served today" variant="sm" color={theme.colors.textSecondary} />
                <Typography text="12" variant="sm" weight="medium" />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Typography text="Average service time" variant="sm" color={theme.colors.textSecondary} />
                <Typography text="28 min" variant="sm" weight="medium" />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Typography text="Customer rating" variant="sm" color={theme.colors.textSecondary} />
                <Typography text="4.8 ⭐" variant="sm" weight="medium" color={theme.colors.primary} />
              </div>
<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                 <Typography text="Tips received" variant="sm" color={theme.colors.textSecondary} />
                 <Typography text={`KES 45`} variant="sm" weight="medium" color={theme.colors.success} />
               </div>
            </div>
          </CompactCard>

          {/* Shop Stats */}
          <CompactCard>
            <Typography text="Shop Overview" variant="lg" weight="bold" style={{ marginBottom: "1.5rem" }} />
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
               <Typography text="Total customers in shop" variant="sm" color={theme.colors.textSecondary} />
               <Typography text={`${queue.length + 3}`} variant="sm" weight="medium" />
             </div>
             <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
               <Typography text="Active barbers" variant="sm" color={theme.colors.textSecondary} />
               <Typography text="3" variant="sm" weight="medium" />
             </div>
             <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
               <Typography text="Average wait time" variant="sm" color={theme.colors.textSecondary} />
               <Typography text="20 min" variant="sm" weight="medium" />
             </div>
             <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
               <Typography text="Shop occupancy" variant="sm" color={theme.colors.textSecondary} />
               <Typography text="85%" variant="sm" weight="medium" color={theme.colors.primary} />
             </div>
            </div>
          </CompactCard>
        </RightColumn>
      </MainGrid>
    </DashboardContainer>
  )
}
