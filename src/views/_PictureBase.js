import i from '../../ui_core/i';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import E from '../../ui_core/E';
import WidthCssUpdater from '../../ui_core/WidthCssUpdater';
import _createImageHoverButton  from '../../ui_core/_createImageHoverButton';
import _createButton  from '../../ui_core/_createButton';
import isNullOrUndefined   from '../../core/isNullOrUndefined';
import isNotNullOrUndefined   from '../../core/isNotNullOrUndefined';
import Category from '../../components/Category';
import Group from '../../components/Group';
import FieldType from '../../enums/FieldType';
import IconField from '../../components/IconField';
import MultimediaSubType from '../../enums/MultimediaSubType';
import MultimediaItemStatus from '../../multimedia/MultimediaItemStatus';
export default class UserProfilePicture{
	constructor({userMultimediaItem, editable, isMe}){
		this._userMultimediaItem = userMultimediaItem;
		isMe = true;
		const disposes = [];
		this._disposes =  disposes;
		this.dispose = this.dispose.bind(this);
		this._statusChanged = this._statusChanged.bind(this);
		this._element = E.div('user-profile-picture');
		this._imgWrapperElement = E.div('img-wrapper');
		this._img = E.img('img');
		this._element.appendChild(this._imgWrapperElement);
		this._imgWrapperElement.appendChild(this._img);
		PropertyBindingFactory.standard(this, this._userMultimediaItem, 'status', this._statusChanged);
		if(isMe){
			this._optionsElement = E.div('options');
			this._deleteButton = _createImageHoverButton(i('Delete'), i('DeleteHover'),
			'button-delete', 
				model.delete, disposes, true);
			this._optionsElement.appendChild(this._deleteButton);
			this._buttonExpandOptions = _createImageHoverButton(i('Ellipsis'), i('EllipsisHover'),
			'button-expand-options', 
				model.expandOptions, disposes, true);
			this._optionsElement.appendChild(this._buttonExpandOptions);
			this._imgWrapperElement.appendChild(this._optionsElement);
		}
	}
	get element(){
		return this._element;
	}
	dispose(){
		if(this._element.parentNode)
			this._element.parentNode.removeChild(this._element);
		this._disposes?.forEach(d=>d());
		this.myBindings?.dispose();
	}
	_createPictureView(model){
		const view = new UserProfilePicture({model});
		this._entriesElement.appendChild(view.element);
		return view;
	}
	_statusChanged(value){
		switch(value){
			case MultimediaItemStatus.Live:
				this._img.src = this._userMultimediaItem.getUrl(MultimediaSubType.FullSizePicture);
		}
	}
}