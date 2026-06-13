import i from '../../ui_core/i';
import E from '../../ui_core/E';
import spinner1 from '../../components/spinners/spinner1';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import _createImageHoverButton  from '../../ui_core/_createImageHoverButton';
import MultimediaSubType from '../../enums/MultimediaSubType';
import MultimediaItemStatus from '../../multimedia/MultimediaItemStatus';
import './MultimediaItem.scss';
export default function MultimediaItem({self, model, editModel}){
	self||=this;
	const disposes = (self._disposes = []);
	const element = (self.element = E.div('multimedia-item'));
	const imgWrapperElement = E.div('img-wrapper');
	const img = (self._img = E.img('img'));
	const onImg = (value)=>{
		if(value){
			img.classList.add('loaded');
			img.classList.remove('error');
		}
		else{
			img.classList.remove('loaded');
			img.classList.add('error');
		}
	};
	img.onload = ()=>onImg(true);
	img.onerror = ()=>onImg(false);
	element.appendChild(imgWrapperElement);
	imgWrapperElement.appendChild(img);
	self.dispose =()=>{
		element.parentNode?.removeChild(element);
		disposes.forEach(d=>d());
		self.myBindings?.dispose();
	};
	let currentStatusClassName;
	let textElement;
	const statusChanged = ({status})=>{
		if(currentStatusClassName)
			element.classList.remove(currentStatusClassName);
		currentStatusClassName = MultimediaItemStatus.getClassName(status);
		element.classList.add(currentStatusClassName);
		switch(status){
			case MultimediaItemStatus.Live:
				imgWrapperElement.appendChild(E.div('spinner'));
				break;
			case MultimediaItemStatus.PendingUpload:
				element.appendChild(spinner1(1));
				break;
			case MultimediaItemStatus.PendingModeration:
				setText(self, 'Pending Moderation');
				break;
			case MultimediaItemStatus.ModerationDeleted:
				setText(self, 'Deleted by moderator');
				break;
			case MultimediaItemStatus.Failed:
				setText(self, 'Failed :(');
				break;
			default:
		}
	};
	disposes.push(model.addEventListener('statusChanged', statusChanged));
	statusChanged({status:model.status});
	if(editModel){
		const optionsElement = E.div('options');
		optionsElement.appendChild(_createImageHoverButton(i('Delete'), i('DeleteHover'),
			'button-delete', editModel.delete, disposes, true));
		optionsElement.appendChild(_createImageHoverButton(i('Ellipsis'), i('EllipsisHover'),
			'button-expand-options', editModel.expandOptions, disposes, true));
		element.appendChild(optionsElement);
	}
}
function setText(self, text){
	if(!self._textElement){
		self._textElement = E.div('text');
		self.element.appendChild(self._textElement);
	}
	self._textElement.textContent = text;
}