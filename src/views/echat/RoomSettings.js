import i from '../../ui_core/i';
import E from '../../ui_core/E';
import _createImageHoverButton from '../../ui_core/_createImageHoverButton';
import _createImageHoverTextButton from '../../ui_core/_createImageHoverTextButton';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import FieldType from '../../enums/FieldType';
import GenericPopupMenu from '../../components/GenericPopupMenu';
import IconField from '../../components/IconField';
import OrderedItems from '../../tippler_ui/OrderedItems';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import MultimediaSubType from '../../enums/MultimediaSubType';
import Scroller from '../../components/Scroller';
import Administrators from './Administrators';
import '../../components/MenuWithHeader.css';
import './RoomSettings.scss';
export default class RoomSettings extends GenericPopupMenu{
	constructor({model}){
		super({
			model,
			className:'room-settings',
			title:'Room Settings', 
			hideOnClickedOff:true,
			propertyNameVisible:'visible',
			hasBlocker:true
		})
		const disposes = this._disposes;
		const contentElement = E.div('content');
		this._scroller = new Scroller({childElement:contentElement});
		const iconFields = [ 
			new IconField({model, icon:i('Label'), title:'Name', propertyName:'name',
				editable:true, cssClass:'name', disposes,
				methodNameFinishedEditing:'finishedEditingName', isVisible:true}),
			new IconField({model, icon:i('Eye'), title:'Visibility', 
				propertyName:'visibility', disposes,
				propertyNameItems:'visibilities', editable:true, cssClass:'visibility',
				type:FieldType.Select,
				methodNameFinishedEditing:'finishedEditingVisibility'}),
			new IconField({model, icon:i('Tags'), title:'Tags', extraInfo:'(max 30)',
				propertyName:'tags', disposes, editable:true, cssClass:'tags',
				type:FieldType.TagsEditor,
				methodNameFinishedEditing:'finishedEditingTags'})
		];
		iconFields.forEach(e=>contentElement.appendChild(e.element));
		const pictureFieldElement = E.div('picture-field');
		const pictureElement = E.div('picture');
		const pictureImgElement = E.img('img');
		pictureElement.appendChild(pictureImgElement);
		pictureFieldElement.appendChild(pictureElement);
		pictureImgElement.addEventListener('load', ()=>{
			pictureElement.classList.add('has-image');
		});
		pictureImgElement.addEventListener('error', ()=>{
			pictureElement.classList.remove('has-image');
		});
		const buttonSelectPicture = _createImageHoverTextButton(
				i('OpenImage'), i('OpenImageHover'), 'button-select-picture', 
				model.uploadPicture, disposes, 'Select Picture', true
		);
		pictureFieldElement.appendChild(buttonSelectPicture);
		contentElement.appendChild(pictureFieldElement);
		PropertyBindingFactory.standard(this, model, 'pictureMultimediaToken', (pictureMultimediaToken)=>{
			pictureImgElement.src = !pictureMultimediaToken?null:pictureMultimediaToken.getUrl(MultimediaSubType.FullSizePicture);
		});
		PropertyBindingFactory.standard(this, model, 'administrators', ()=>{
			setTimeout(this._scroller.resize, 0);
		});
		window.doA = this._scroller.resize;
		this._administrators = new Administrators({model});
		contentElement.appendChild(this._administrators.element);
		this._innerElement.appendChild(this._scroller.element);
		//toField(nameTextBox.element, 'Name', i('NameBadge'));
	}
	get element(){
		return this._element;
	}
	dispose(){
		this._administrators.dispose();
		this.myBindings.dispose();
		this._scroller.dispose();
	}
}