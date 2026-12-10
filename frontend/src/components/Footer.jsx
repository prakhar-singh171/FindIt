const Footer = () => {
  return (
    <footer className="mt-16 border-t bg-white">
      <div className="mx-auto max-w-7xl px-5 py-6 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} FindIt. Helping lost belongings find their way home.
      </div>
    </footer>
  );
};

export default Footer;