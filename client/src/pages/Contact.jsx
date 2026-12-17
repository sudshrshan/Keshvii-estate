import { toast } from "../toast.js";
import { api, fields, run } from "../api.js";

export default function Contact() {
  const send = (event) => {
    const values = fields(event);
    run(async () => {
      await api("/enquiries", "POST", values);
      event.target.reset();
      toast("Thanks. An advisor will call you soon.");
    });
  };

  return (
    <section className="sec">
      <div className="w">
        <form className="pan" onSubmit={send}>
          <h2>Get in touch</h2>
          <label>Name</label>
          <input name="n" required />
          <label>Mobile number</label>
          <input name="p" pattern="[0-9]{10}" maxLength={10} required />
          <label>I am interested in</label>
          <select name="i">
            <option>Purchase</option>
            <option>Sale</option>
            <option>Rent</option>
            <option>Other</option>
          </select>
          <label>Message</label>
          <textarea name="m" rows={3} />
          <button className="btn au">Send enquiry</button>
        </form>
      </div>
    </section>
  );
}
