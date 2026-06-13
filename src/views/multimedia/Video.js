import i  from '../../ui_core/i';
import _createImageHoverButton  from '../../ui_core/_createImageHoverButton';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import MultimediaSubType from '../../enums/MultimediaSubType';
import MultimediaItemStatus from '../../multimedia/MultimediaItemStatus';
import MultimediaItem from './MultimediaItem';
import InjectableVideoPlayerViewModel from '../../view_models/multimedia/InjectableVideoPlayerViewModel';
import './Video.scss';
export default function Video({self, model, editModel}){
	self ||=this;
	MultimediaItem({self, model, editModel});
	self.element.classList.add('video');
	const playButton =_createImageHoverButton(i('Play'), i('PlayHover'), 'play-button', 
		()=>{
			InjectableVideoPlayerViewModel.instance.play({model, view:self});
		}, self._disposes);
	self.element.appendChild(playButton);
	const statusChanged = ({status})=>{	
		switch(status){
			case MultimediaItemStatus.Live:
				self._img.src = model.getUrl(MultimediaSubType.ThumbnailPicture);
				break;
		}
	};
	self._disposes.push(model.addEventListener('statusChanged', statusChanged));
	statusChanged({status:model.status});
}