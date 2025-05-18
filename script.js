
document.addEventListener('DOMContentLoaded', () => {
  // Handle contact form submission
  const contactForm = document.getElementById('contactForm');
  
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const formData = {
      firstName: contactForm.firstName.value,
      lastName: contactForm.lastName.value,
      email: contactForm.email.value,
      message: contactForm.message.value
    };
    
    console.log('Form submitted:', formData);
    // Here you would typically send the data to your backend
    
    // Reset form
    contactForm.reset();
    alert('Thank you for your message! We will get back to you soon.');
  });
});
