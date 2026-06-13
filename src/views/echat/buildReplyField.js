import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import E from '../../ui_core/E';
import i from '../../ui_core/i';
import _createImageHoverButton from '../../ui_core/_createImageHoverButton';
export default function buildReplyField({self, disposes, model}){
	const element = E.div('reply-field');
	const prefixElement = E.span('prefix');
	prefixElement.textContent = 'Replying to';
	const usernameElement = E.span('username');
	element.appendChild(prefixElement);
	element.appendChild(usernameElement);
	const buttonClear = _createImageHoverButton(i('Close'), i('CloseHover'), 'clear', 
		model.clearReplyTo, disposes, true);
	element.appendChild(buttonClear);
	PropertyBindingFactory.standard(self, model, 'replyTo', (replyTo)=>{
		if(replyTo){
			const {username} = replyTo;
			usernameElement.textContent = username;
			element.classList.add('visible');
			setTimeout(self._focusEnd, 0);
		}
		else{
			usernameElement.textContent = null;
			element.classList.remove('visible');
		}
	});
	return element;
}