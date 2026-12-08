import Nav from '../../components/Nav';
import KeyboardTestPage from '../../components/KeyboardTestPage';

export const metadata = {
  title: 'Kiểm tra bàn phím | Kcapz',
  description: 'Kiểm tra phản hồi từng phím trên các layout 60%, 65%, 75%, TKL và Fullsize.',
};

export default function KeyboardTestRoute() {
  return <><Nav /><KeyboardTestPage /><footer className="keyboard-test-footer">KCAPZ · YOUR KEYS. YOUR SOUND.</footer></>;
}
