import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import MultimediaSubType from '../../enums/MultimediaSubType';
import MultimediaItemStatus from '../../multimedia/MultimediaItemStatus';
import MultimediaItem from './MultimediaItem';
import './Picture.scss';
export default function Picture({self, model, editModel}){
	self ||=this;
	MultimediaItem({self, model, editModel});
	self.element.classList.add('picture');
	const statusChanged = ({status})=>{	
		switch(status){
			case MultimediaItemStatus.Live:
				self._img.src = model.getUrl(MultimediaSubType.FullSizePicture);
				break;
		}
	};
	self._disposes.push(model.addEventListener('statusChanged', statusChanged));
	statusChanged({status:model.status});
}