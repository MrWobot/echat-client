const LineType ={Vertical:1, Horizontal:2};
LineType.getCssClass=function(value){
	switch(value){
		case LineType.Vertical:
			return 'vertical';
		case LineType.Horizontal:
			return 'horizontal';
		default:
			throw new Error(`Not implemented for ${value}`);
	}
};
export default LineType;