import E from '../../ui_core/E';
import Emoticon from '../emoticons/Emoticon';
import EmoticonsManager from '../../emoticons/EmoticonsManager';
export default function ReactionsGroup({model}){
	const self = this;
	const element = (self.element = E.div('reactions-group'));
	const emoticon = EmoticonsManager.instance.getFromCode(model.code);
	const emoticonView = new Emoticon({model:emoticon});
	element.appendChild(emoticonView.element);
	const countElement = E.div('count');
	element.appendChild(countElement);
	let disposes;
	element.addEventListener('mousedown', model.clicked);
	const setCount = ()=>{
			countElement.textContent = model.size;
	};
	disposes = [
		model.addEventListener('changed', setCount),
		model.addEventListener('dispose', ()=>{
			element.removeEventListener('mousedown', model.clicked);
			element.parentNode?.removeChild(element);
			disposes.forEach(d=>d());
		})
	];
	setCount();
}