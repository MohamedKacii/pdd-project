export default function ConfirmDialog({ title, message, onConfirm, onCancel }) {
  return (
    <div className="modal-overlay" onClick={onCancel}>
      <div className="confirm-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="confirm-dialog-icon">⚠️</div>
        <h3>{title || 'Confirmer la suppression'}</h3>
        <p>{message || 'Êtes-vous sûr de vouloir supprimer cet élément ? Cette action est irréversible.'}</p>
        <div className="confirm-dialog-actions">
          <button className="btn btn-outline" onClick={onCancel}>Annuler</button>
          <button className="btn btn-danger" onClick={onConfirm}>Supprimer</button>
        </div>
      </div>
    </div>
  );
}
