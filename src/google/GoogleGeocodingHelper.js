export default class GoogleGeocodingHelper{
	static getFormattedAddressAndAddressComponentsFromLatLng(google, latLng){
		return new Promise((resolve, reject)=>{
			const geocoder = new google.maps.Geocoder();
			geocoder.geocode({latLng}, (geocodeResults, status)=>{
				const GeocoderStatus = google.maps.GeocoderStatus
				switch(status){
					case GeocoderStatus.OK: 
						const firstGeocodeResult = geocodeResults[0];
						console.log(geocodeResults);
						/*GoogleGeocodingHelper
							.getFormattedAddressFromAddressComponents(
								GoogleGeocodingHelper.getAddressComponentsFromGeocodeResult(
									firstGeocodeResult
							));*/
						resolve({
							formattedAddress:firstGeocodeResult.formatted_address,
							addressComponents:firstGeocodeResult.address_components
						});
					return;
					case GeocoderStatus.ZERO_RESULTS: 
						resolve({formattedAddress:null, addressComponents:null});
						return;
					case GeocoderStatus.OVER_QUERY_LIMIT: 
					case GeocoderStatus.REQUEST_DENIED:
					case GeocoderStatus.INVALID_REQUEST:
					case GeocoderStatus.UNKNOWN_ERROR:
					case GeocoderStatus.ERROR:
					default:
						reject(status);
						return;
				}
			});
		});
	}

	static getAddressComponentsFromGeocodeResult(result){
		var obj={};
        var addressComponents = result.address_components;
        for (var i = 0; i < addressComponents.length; i++)
        {
            var addressComponent = addressComponents[i];
            for (var j = 0; j < addressComponent.types.length; j++) {
                var type = addressComponent.types[j];
				obj[type]=addressComponent.short_name;
            }
        }
		return obj;
	}

	static getFormattedAddressFromAddressComponents(addressComponents)
    {
        var str='';
		var seperator=', ';
        var first=true;
		const postalTown = addressComponents['postal_town'];
        if(postalTown){
             if(first)first=false;else str+=seperator;
			 str+=postalTown;
		}
		const locality = addressComponents['locality'];
        if(locality){
             if(first)first=false;else str+=seperator;
			 str+=locality;
		}
		const administrativeAreaLevel2 = addressComponents['administrative_area_level_2'];
		if(administrativeAreaLevel2)
		{
             if(first)first=false;else str+=seperator;
			 str+=administrativeAreaLevel2;
		}
        const administrativeAreaLevel1 = addressComponents['administrative_area_level_1'];
		if(administrativeAreaLevel1){
             if(first)first=false;else str+=seperator;str+=administrativeAreaLevel1;}
        const country = addressComponents['country'];
        if(country){
             if(first)first=false;else str+=seperator;str+=country;}
        return str;
            
    }
}