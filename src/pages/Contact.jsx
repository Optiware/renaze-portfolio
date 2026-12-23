import React, { useState } from 'react';
import { Mail, MapPin } from 'lucide-react';
import { personalInfo } from '../data/portfolioData';

const ContactSection = () => {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [status, setStatus] = useState({ type: '', text: '' });

  const handleSubmit = (e) => {
    e.preventDefault();

    const name = formData.name.trim();
    const email = formData.email.trim();
    const message = formData.message.trim();

    if (!name || !email || !message) {
      setStatus({ type: 'error', text: 'Veuillez remplir tous les champs.' });
      return;
    }

    // Ouvre le client mail avec le message pré-rempli (site statique sans backend)
    const subject = encodeURIComponent(`Contact portfolio - ${name}`);
    const body = encodeURIComponent(`De : ${name} (${email})\n\n${message}`);
    window.location.href = `mailto:${personalInfo.email}?subject=${subject}&body=${body}`;

    setStatus({
      type: 'success',
      text: 'Votre logiciel de messagerie va s’ouvrir avec le message pré-rempli.'
    });
  };

  return (
    <section className="min-h-screen flex items-center py-20">
      <div className="max-w-4xl mx-auto px-6">
        <h2 className="text-5xl font-bold text-white text-center mb-16">Contact</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          <div>
            <h3 className="text-2xl font-bold text-white mb-8">Travaillons ensemble</h3>
            <p className="text-lg text-gray-300 mb-8">
              Vous avez un projet en tête ? N'hésitez pas à me contacter pour en discuter.
            </p>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <Mail className="text-blue-400" size={24} />
                <a href={`mailto:${personalInfo.email}`} className="text-gray-300 hover:text-blue-400">
                  {personalInfo.email}
                </a>
              </div>
              <div className="flex items-center gap-4">
                <MapPin className="text-blue-400" size={24} />
                <span className="text-gray-300">{personalInfo.location}</span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="contact-name" className="sr-only">Votre nom</label>
              <input
                id="contact-name"
                type="text"
                required
                placeholder="Votre nom"
                className="w-full p-4 bg-gray-800/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-blue-400 focus:outline-none transition-colors duration-200"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor="contact-email" className="sr-only">Votre email</label>
              <input
                id="contact-email"
                type="email"
                required
                placeholder="Votre email"
                className="w-full p-4 bg-gray-800/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-blue-400 focus:outline-none transition-colors duration-200"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div>
              <label htmlFor="contact-message" className="sr-only">Votre message</label>
              <textarea
                id="contact-message"
                rows="6"
                required
                placeholder="Votre message"
                className="w-full p-4 bg-gray-800/50 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:border-blue-400 focus:outline-none transition-colors duration-200 resize-none"
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              ></textarea>
            </div>

            {status.text && (
              <p
                role="status"
                className={`text-sm ${status.type === 'error' ? 'text-red-400' : 'text-green-400'}`}
              >
                {status.text}
              </p>
            )}

            <button
              type="submit"
              className="w-full py-4 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors duration-200"
            >
              Envoyer le message
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;