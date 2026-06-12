"use client";

import { addActivity } from "../lib/activityLog";
import React, { useEffect, useMemo, useState } from "react";
import styles from "./InfoManager.module.css";

type Contact = {
  id: string;
  name: string;
  role: string;
  company: string;
  phone: string;
  email: string;
  notes: string;
};

type ImportantInfo = {
  id: string;
  title: string;
  category: string;
  value: string;
  notes: string;
};

const CONTACTS_KEY = "varna_property_contacts";
const INFOS_KEY = "varna_property_important_infos";

const emptyContact: Contact = {
  id: "",
  name: "",
  role: "",
  company: "",
  phone: "",
  email: "",
  notes: "",
};

const emptyInfo: ImportantInfo = {
  id: "",
  title: "",
  category: "Général",
  value: "",
  notes: "",
};

export default function InfoManager() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [infos, setInfos] = useState<ImportantInfo[]>([]);
  const [search, setSearch] = useState("");

  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [infoModalOpen, setInfoModalOpen] = useState(false);

  const [contactForm, setContactForm] = useState<Contact>(emptyContact);
  const [infoForm, setInfoForm] = useState<ImportantInfo>(emptyInfo);

  const [editingContactId, setEditingContactId] = useState<string | null>(null);
  const [editingInfoId, setEditingInfoId] = useState<string | null>(null);

  useEffect(() => {
    loadContactsAndInfos();
  }, []);

  const loadContactsAndInfos = () => {
    try {
      const savedContacts = localStorage.getItem(CONTACTS_KEY);
      const savedInfos = localStorage.getItem(INFOS_KEY);

      setContacts(savedContacts ? JSON.parse(savedContacts) : []);
      setInfos(savedInfos ? JSON.parse(savedInfos) : []);
    } catch {
      setContacts([]);
      setInfos([]);
    }
  };

  const notifyDashboard = () => {
    window.dispatchEvent(new Event("varna-infos-updated"));
  };

  const filteredContacts = useMemo(() => {
    const q = search.toLowerCase().trim();

    if (!q) return contacts;

    return contacts.filter((contact) =>
      [contact.name, contact.role, contact.company, contact.phone, contact.email, contact.notes]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [contacts, search]);

  const filteredInfos = useMemo(() => {
    const q = search.toLowerCase().trim();

    if (!q) return infos;

    return infos.filter((info) =>
      [info.title, info.category, info.value, info.notes]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [infos, search]);

  const saveContactsToStorage = (updated: Contact[]) => {
    addActivity({
  type: "contact",
  title: editingContactId ? "Contact modifié" : "Contact ajouté",
  description: cleaned.name,
});
    setContacts(updated);
    localStorage.setItem(CONTACTS_KEY, JSON.stringify(updated));
    notifyDashboard();
  };

  const saveInfosToStorage = (updated: ImportantInfo[]) => {
    setInfos(updated);
    localStorage.setItem(INFOS_KEY, JSON.stringify(updated));
    notifyDashboard();
  };

  const openAddContact = () => {
    setEditingContactId(null);
    setContactForm(emptyContact);
    setContactModalOpen(true);
  };

  const openEditContact = (contact: Contact) => {
    setEditingContactId(contact.id);
    setContactForm(contact);
    setContactModalOpen(true);
  };

  const openAddInfo = () => {
    setEditingInfoId(null);
    setInfoForm(emptyInfo);
    setInfoModalOpen(true);
  };

  const openEditInfo = (info: ImportantInfo) => {
    setEditingInfoId(info.id);
    setInfoForm(info);
    setInfoModalOpen(true);
  };

  const closeContactModal = () => {
    setContactModalOpen(false);
    setEditingContactId(null);
    setContactForm(emptyContact);
  };

  const closeInfoModal = () => {
    setInfoModalOpen(false);
    setEditingInfoId(null);
    setInfoForm(emptyInfo);
  };

  const saveContact = () => {
    const cleaned: Contact = {
      id: editingContactId || Date.now().toString(),
      name: contactForm.name.trim(),
      role: contactForm.role.trim(),
      company: contactForm.company.trim(),
      phone: contactForm.phone.trim(),
      email: contactForm.email.trim(),
      notes: contactForm.notes.trim(),
    };

    if (!cleaned.name) {
      alert("Inscris au moins le nom du contact.");
      return;
    }

    const updated = editingContactId
      ? contacts.map((contact) => (contact.id === editingContactId ? cleaned : contact))
      : [cleaned, ...contacts];

    saveContactsToStorage(updated);
    closeContactModal();
  };

  const saveInfo = () => {
    const cleaned: ImportantInfo = {
      id: editingInfoId || Date.now().toString(),
      title: infoForm.title.trim(),
      category: infoForm.category.trim() || "Général",
      value: infoForm.value.trim(),
      notes: infoForm.notes.trim(),
    };

    if (!cleaned.title) {
      alert("Inscris au moins le titre.");
      return;
    }

    const updated = editingInfoId
      ? infos.map((info) => (info.id === editingInfoId ? cleaned : info))
      : [cleaned, ...infos];

    saveInfosToStorage(updated);
    closeInfoModal();
    addActivity({
  type: "info",
  title: editingInfoId ? "Info modifiée" : "Info ajoutée",
  description: cleaned.title,
});
  };

  const removeContact = (id: string) => {
  const deleted = contacts.find((contact) => contact.id === id);

  saveContactsToStorage(contacts.filter((contact) => contact.id !== id));

  addActivity({
    type: "contact",
    title: "Contact supprimé",
    description: deleted?.name || "Contact retiré",
  });
};

  const removeInfo = (id: string) => {
  const deleted = infos.find((info) => info.id === id);

  saveInfosToStorage(infos.filter((info) => info.id !== id));

  addActivity({
    type: "info",
    title: "Info supprimée",
    description: deleted?.title || "Info retirée",
  });
};

  return (
    <section className={styles.page}>
      <div className={styles.header}>
        <div className={styles.titleBlock}>
          <div className={styles.iconBox}>👥</div>

          <div>
            <p className={styles.eyebrow}>Gestion hypothécaire personnelle</p>
            <h2>Infos & contacts</h2>
            <p>Centralise les contacts utiles, références, comptes et notes.</p>
          </div>
        </div>

        <div className={styles.topActions}>
          <div className={styles.datePill}>📅 Juin 2026</div>

          <button className={styles.greenButton} onClick={openAddContact}>
            + Ajouter
          </button>
        </div>
      </div>

      <div className={styles.toolbar}>
        <div className={styles.searchBox}>
          <span>⌕</span>

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Rechercher..."
          />
        </div>

        <div className={styles.toolbarActions}>
          <button className={styles.whiteButton} onClick={openAddInfo}>
            📄 Ajouter une info
          </button>

          <button className={styles.greenButton} onClick={openAddContact}>
            👤 Ajouter un contact
          </button>
        </div>
      </div>

      <div className={styles.grid}>
        <section className={styles.panel}>
          <div className={styles.panelHead}>
            <div className={styles.panelIcon}>👥</div>

            <div>
              <h3>Contacts utiles</h3>
              <p>Syndic, fournisseurs, concierge et gestionnaire.</p>
            </div>

            <span className={styles.countPill}>
              {filteredContacts.length} contact{filteredContacts.length > 1 ? "s" : ""}
            </span>
          </div>

          <div className={styles.list}>
            {filteredContacts.length === 0 ? (
              <div className={styles.empty}>Aucun contact enregistré</div>
            ) : (
              filteredContacts.map((contact) => (
                <div className={styles.contactRow} key={contact.id}>
                  <div className={styles.avatar}>
                    {contact.name.charAt(0).toUpperCase()}
                  </div>

                  <div className={styles.contactContent}>
                    <strong>{contact.name}</strong>

                    <span>
                      {[contact.role, contact.company].filter(Boolean).join(" · ") || "Contact"}
                    </span>

                    <div className={styles.miniDetails}>
                      {contact.phone && <small>📞 {contact.phone}</small>}
                      {contact.email && <small>✉️ {contact.email}</small>}
                    </div>

                    {contact.notes && <p>{contact.notes}</p>}
                  </div>

                  <div className={styles.rowActions}>
                    <button className={styles.editButton} onClick={() => openEditContact(contact)}>
                      Modifier
                    </button>

                    <button className={styles.deleteButton} onClick={() => removeContact(contact.id)}>
                      Supprimer
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>

        <section className={styles.panel}>
          <div className={styles.panelHead}>
            <div className={styles.panelIcon}>📄</div>

            <div>
              <h3>Informations importantes</h3>
              <p>Comptes, références, accès et paiements.</p>
            </div>

            <span className={styles.countPill}>
              {filteredInfos.length} info{filteredInfos.length > 1 ? "s" : ""}
            </span>
          </div>

          <div className={styles.list}>
            {filteredInfos.length === 0 ? (
              <div className={styles.empty}>Aucune information enregistrée</div>
            ) : (
              filteredInfos.map((info) => (
                <div className={styles.infoRow} key={info.id}>
                  <div>
                    <span className={styles.categoryPill}>{info.category}</span>
                    <strong>{info.title}</strong>

                    {info.value && <em>{info.value}</em>}
                    {info.notes && <p>{info.notes}</p>}
                  </div>

                  <div className={styles.rowActions}>
                    <button className={styles.editButton} onClick={() => openEditInfo(info)}>
                      Modifier
                    </button>

                    <button className={styles.deleteButton} onClick={() => removeInfo(info.id)}>
                      Supprimer
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {contactModalOpen && (
        <div className="modal-backdrop" onClick={closeContactModal}>
          <div className="expense-modal" onClick={(event) => event.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingContactId ? "Modifier le contact" : "Ajouter un contact"}</h3>

              <button className="modal-close" onClick={closeContactModal}>
                ×
              </button>
            </div>

            <div className="modal-grid">
              <label>
                Nom
                <input
                  value={contactForm.name}
                  onChange={(event) =>
                    setContactForm((current) => ({
                      ...current,
                      name: event.target.value,
                    }))
                  }
                />
              </label>

              <label>
                Rôle
                <input
                  value={contactForm.role}
                  onChange={(event) =>
                    setContactForm((current) => ({
                      ...current,
                      role: event.target.value,
                    }))
                  }
                />
              </label>

              <label>
                Compagnie
                <input
                  value={contactForm.company}
                  onChange={(event) =>
                    setContactForm((current) => ({
                      ...current,
                      company: event.target.value,
                    }))
                  }
                />
              </label>

              <label>
                Téléphone
                <input
                  value={contactForm.phone}
                  onChange={(event) =>
                    setContactForm((current) => ({
                      ...current,
                      phone: event.target.value,
                    }))
                  }
                />
              </label>

              <label>
                Email
                <input
                  value={contactForm.email}
                  onChange={(event) =>
                    setContactForm((current) => ({
                      ...current,
                      email: event.target.value,
                    }))
                  }
                />
              </label>

              <label>
                Notes
                <textarea
                  className="modal-textarea compact-note"
                  value={contactForm.notes}
                  onChange={(event) =>
                    setContactForm((current) => ({
                      ...current,
                      notes: event.target.value,
                    }))
                  }
                />
              </label>
            </div>

            <div className="modal-actions">
              <button className="secondary-button" onClick={closeContactModal}>
                Annuler
              </button>

              <button className="primary-button" onClick={saveContact}>
                {editingContactId ? "Enregistrer modification" : "Enregistrer"}
              </button>
            </div>
          </div>
        </div>
      )}

      {infoModalOpen && (
        <div className="modal-backdrop" onClick={closeInfoModal}>
          <div className="expense-modal" onClick={(event) => event.stopPropagation()}>
            <div className="modal-header">
              <h3>{editingInfoId ? "Modifier l’information" : "Ajouter une information"}</h3>

              <button className="modal-close" onClick={closeInfoModal}>
                ×
              </button>
            </div>

            <div className="modal-grid">
              <label>
                Titre
                <input
                  value={infoForm.title}
                  onChange={(event) =>
                    setInfoForm((current) => ({
                      ...current,
                      title: event.target.value,
                    }))
                  }
                />
              </label>

              <label>
                Catégorie
                <select
                  value={infoForm.category}
                  onChange={(event) =>
                    setInfoForm((current) => ({
                      ...current,
                      category: event.target.value,
                    }))
                  }
                >
                  <option>Général</option>
                  <option>Compte</option>
                  <option>Paiement</option>
                  <option>Assurance</option>
                  <option>Taxes</option>
                  <option>Accès</option>
                </select>
              </label>

              <label>
                Valeur
                <input
                  value={infoForm.value}
                  onChange={(event) =>
                    setInfoForm((current) => ({
                      ...current,
                      value: event.target.value,
                    }))
                  }
                />
              </label>

              <label>
                Notes
                <textarea
                  className="modal-textarea compact-note"
                  value={infoForm.notes}
                  onChange={(event) =>
                    setInfoForm((current) => ({
                      ...current,
                      notes: event.target.value,
                    }))
                  }
                />
              </label>
            </div>

            <div className="modal-actions">
              <button className="secondary-button" onClick={closeInfoModal}>
                Annuler
              </button>

              <button className="primary-button" onClick={saveInfo}>
                {editingInfoId ? "Enregistrer modification" : "Enregistrer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}