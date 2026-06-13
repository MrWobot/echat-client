import GenericPopupMenu from '../../components/GenericPopupMenu';
import _addElseRemoveClass from '../../ui_core/_addElseRemoveClass';
import i from '../../ui_core/i';
import ClickedOffManager from '../../ui_core/ClickedOffManager';
import E from '../../ui_core/E';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import Select from '../../tippler_ui/Select';
import Button from '../../tippler_ui/Button';
import MultiSelect from '../../tippler_ui/MultiSelect';
import TextBox from '../../tippler_ui/TextBox';
import UploadMultimediaFields from '../../enums/UploadMultimediaFields';
import Constants from '../../constants/Generated';
import './UploadMultimediaItemDialog.scss';
export default class UploadMultimediaItemDialogBase extends GenericPopupMenu{
	constructor({model, className, title}){
		super({
			model, 
			className, 
			title,
			hasBlocker:true
		});
		this._model = model;
		this._menuElement.classList.add('upload-multimedia-item-dialog');
		const disposes = this._disposes;
		this.dispose = this.dispose.bind(this);
		this._fieldsChanged = this._fieldsChanged.bind(this);
		this._loadedChanged = this._loadedChanged.bind(this);
		this._selectXRating = new Select({
			model, className:'x-rating',  defaultAbove:true,
			propertyNameSelectedValue:'xRating',  propertyNameItems:'xRatings', 
			itemTextName:'text', itemValueName:'value'
		});
		this._multiSelectVisibleTo = new MultiSelect({
			model, className:'visible-to', defaultAbove:true, 
			propertyNameSelectedValues:'visibleTo',  propertyNameItems:'visibleTos', 
			itemTextName:'text', itemValueName:'value'
		});
		this._textBoxDescription = new TextBox({model, className:'description', 
			placeholder:'Description...', isTextArea:false, 
			propertyName:'description', autoHeight:false, singleLine:true,
			maxLength:Constants.Lengths.MAX_USER_MULTIMEDIA_DESCRIPTION_LENGTH});
		[this._selectXRating, this._multiSelectVisibleTo, this._textBoxDescription]
			.forEach(e=>this._innerElement.appendChild(e.element));
		this._buttonUpload = new Button({model, img:i('Upload'), 
			imgHovering:i('UploadHover'), imgDisabled:i('Upload'), className:'button-upload', 
				propertyNameDisabled:'uploadDisabled',
				click:model.upload, text:'Upload'});
		this._innerElement.appendChild(this._buttonUpload.getElement());
		PropertyBindingFactory.standard(this, model, 'fields', this._fieldsChanged);
		PropertyBindingFactory.standard(this, model, 'loaded', this._loadedChanged);
		PropertyBindingFactory.standard(this, model, 'busy', (busy)=>_addElseRemoveClass(busy, 'busy', this._element));
	}
	dispose(){
		this._selectXRating?.dispose();
		this._multiSelectVisibleTo?.dispose();
		this._textBoxDescription?.dispose();
		super.dispose();
	}
	_fieldsChanged(value){
		const hasField = (field)=>(value&field)===field;
		_addElseRemoveClass(hasField(UploadMultimediaFields.XRating), 'show-x-rating', this._menuElement);
		_addElseRemoveClass(hasField(UploadMultimediaFields.Description), 'show-description', this._menuElement);
		_addElseRemoveClass(hasField(UploadMultimediaFields.VisibleTo), 'show-visible-to', this._menuElement);
	}
	_loadedChanged(value){
		if(value){
			this._menuElement.classList.add('loaded');
			this._menuElement.classList.remove('not-loaded');
			return;
		}
		this._menuElement.classList.add('not-loaded');
		this._menuElement.classList.remove('loaded');
	}
}