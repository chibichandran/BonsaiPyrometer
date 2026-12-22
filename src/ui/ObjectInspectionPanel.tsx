import type { InspectionInfo } from '@/interaction/InteractionTypes';
import { Modal } from './components/Modal';

interface ObjectInspectionPanelProps {
  info: InspectionInfo | null;
  onClose: () => void;
}

export function ObjectInspectionPanel({
  info,
  onClose,
}: ObjectInspectionPanelProps) {
  return (
    <Modal
      isOpen={info !== null}
      title={info ? `${info.icon}  ${info.title}` : ''}
      onClose={onClose}
    >
      {info && (
        <div className="inspection-panel">
          <p className="inspection-panel__badge">
            PREVIEW INSPECTION • {info.id.toUpperCase()}
          </p>
          <dl className="inspection-props">
            {info.properties.map((prop) => (
              <div key={prop.label} className="inspection-prop-row">
                <dt className="inspection-prop-label">{prop.label}</dt>
                <dd className="inspection-prop-value">{prop.value}</dd>
              </div>
            ))}
          </dl>
          <div className="modal-footer-actions">
            <button type="button" className="brass-btn" onClick={onClose}>
              Close (Esc)
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
