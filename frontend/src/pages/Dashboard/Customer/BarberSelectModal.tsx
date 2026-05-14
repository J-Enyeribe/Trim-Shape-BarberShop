import React from "react";
import styled from "styled-components";
import { theme } from "../../../styles/theme";
import { Modal } from "../../../components/atoms/Modal";
import Typography from "../../../components/atoms/Typography";
import Button from "../../../components/atoms/Button";
import { Barber } from "../../../types/barber";

interface BarberSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  barbers: Barber[];
  onSelect: (barberId: number) => void;
  selectedBarberId?: number;
}

const BarberList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 2rem;
`;

const BarberOption = styled.div<{ $isSelected: boolean }>`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border-radius: ${theme.borderRadius.md};
  border: 2px solid ${props => props.$isSelected ? theme.colors.primary : theme.colors.primary + "15"};
  background: ${props => props.$isSelected ? theme.colors.primary + "08" : "transparent"};
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    border-color: ${theme.colors.primary};
    background: ${theme.colors.primary + "05"};
  }
`;

export const BarberSelectModal: React.FC<BarberSelectModalProps> = ({ 
  isOpen, 
  onClose, 
  barbers, 
  onSelect, 
  selectedBarberId 
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Choose Your Barber">
      <BarberList>
        {barbers && barbers.length > 0 ? (
          barbers.map((barber) => (
            <BarberOption 
              key={barber.barberProfileId} 
              $isSelected={selectedBarberId === barber.barberProfileId}
              onClick={() => onSelect(barber.barberProfileId)}
            >
              <div>
                <Typography text={barber.name ?? "Unknown Barber"} variant="md" weight="bold" />
                <Typography 
                  text={`${barber.shopName} • ${barber.queueLength ?? 0} in queue`} 
                  variant="sm" 
                  color={theme.colors.textSecondary} 
                />
              </div>
              <Button 
                text={selectedBarberId === barber.barberProfileId ? "Selected" : "Select"} 
                buttonVariant={selectedBarberId === barber.barberProfileId ? "primary" : "outline"}
                style={{ minWidth: "auto", padding: "0.25rem 0.75rem" }}
              />
            </BarberOption>
          ))
        ) : (
          <Typography text="No barbers available at the moment." variant="sm" color={theme.colors.textSecondary} style={{ textAlign: "center" }} />
        )}
      </BarberList>
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <Button text="Close" buttonVariant="outline" onClick={onClose} />
      </div>
    </Modal>
  );
};
